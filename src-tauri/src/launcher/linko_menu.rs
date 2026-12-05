//! LinkoArts build's F1 menu in the launcher: its settings in the Mode tab, its restarts, and
//! NVIDIA's shader heap for the build's runner.
//!
//! - The settings are the menu's own rows as the build's runner lists them
//!   (`LinkoArts-VI.exe menu-items`, build 0.22 and newer), in the window's language. What each
//!   is set to comes from the same file F1 saves in ([`linko::menu_file`]), over what the build's
//!   launch table sets; a change in the window is written to that file the way F1 writes it, so
//!   the game's menu and the window always show one value.
//! - The menu's SAVE AND RESTART, PRELOAD SHADERS and CLEAR SHADER CACHE end the game and leave
//!   a word in [`restart_file`]; Play starts the game again after doing what it asks
//!   (`launcher::play_with_restarts`).
//! - NVIDIA's shader heap: `LinkoArts-VI.exe nv-profile` writes a driver profile for the runner
//!   (an administrator prompt), `--status` reads it.
//!
//! Running the runner takes the time Windows gives a large program to start: it is done on a
//! thread of its own, and the window asks again until the answer is there.

use super::linko;
use super::*;
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::sync::Mutex;

/// The file the F1 menu leaves its restart word in (`play`, `preload`, `clear`).
pub(crate) fn restart_file() -> PathBuf {
    project_state(linko::REPO).join("f1-restart.txt")
}

/// What the F1 menu asked the launcher to do before the game starts again.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Restart {
    Play,
    /// Prepare every shader first.
    Preload,
    /// Delete the shaders and pipelines made so far first.
    Clear,
}

impl Restart {
    fn parse(word: &str) -> Option<Restart> {
        match word.trim() {
            "play" => Some(Restart::Play),
            "preload" => Some(Restart::Preload),
            "clear" => Some(Restart::Clear),
            _ => None,
        }
    }
}

/// The restart the F1 menu asked for, taken (the file is removed).
pub(crate) fn take_restart() -> Option<Restart> {
    let file = restart_file();
    let word = std::fs::read_to_string(&file).ok()?;
    let _ = std::fs::remove_file(&file);
    Restart::parse(&word)
}

/// A restart word left from before is not acted on.
pub(crate) fn forget_restart() {
    let _ = std::fs::remove_file(restart_file());
}

/// The answer of a run of the runner, kept for the window.
#[derive(Default)]
struct Kept {
    /// What it was run for (the runner, its time, the language).
    key: String,
    busy: bool,
    value: Option<Value>,
}

static ITEMS: Mutex<Kept> = Mutex::new(Kept {
    key: String::new(),
    busy: false,
    value: None,
});

/// The runner's time of change, so that a new build is asked again.
fn runner_key(exe: &Path) -> String {
    let time = std::fs::metadata(exe)
        .and_then(|meta| meta.modified())
        .ok()
        .and_then(|time| time.duration_since(std::time::UNIX_EPOCH).ok())
        .map_or(0, |since| since.as_secs());
    format!("{}|{time}", exe.display())
}

/// Runs the runner with `args` (no window); its output, or why there is none.
fn run_runner(exe: &Path, args: &[&str], env: &[(&str, &str)]) -> Result<String, String> {
    let mut command = std::process::Command::new(exe);
    command.args(args);
    for (name, value) in env {
        command.env(name, value);
    }
    if let Some(folder) = exe.parent() {
        command.current_dir(folder);
    }
    hide_window(&mut command);
    let output = command.output().map_err(|e| e.to_string())?;
    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).trim().to_owned());
    }
    Ok(String::from_utf8_lossy(&output.stdout).into_owned())
}

/// The F1 menu's rows in `language` (`ru`, `en`): `{"state": "ready", "items": [...]}`, or a
/// state the window explains: `loading`, `not_installed`, `old_build` (a build before 0.22,
/// which cannot list them).
fn items(language: &str) -> Value {
    let exe = linko::runner_exe();
    if !exe.is_file() {
        return json!({ "state": "not_installed" });
    }
    let key = format!("{}|{language}", runner_key(&exe));
    let mut kept = ITEMS.lock().unwrap();
    if kept.key == key {
        if let Some(value) = &kept.value {
            return value.clone();
        }
        if kept.busy {
            return json!({ "state": "loading" });
        }
    }
    kept.key = key.clone();
    kept.busy = true;
    kept.value = None;
    drop(kept);
    let language = language.to_owned();
    std::thread::spawn(move || {
        let value = match run_runner(
            &exe,
            &["menu-items"],
            &[("DARNER_MENU_LANGUAGE", &language)],
        ) {
            Ok(text) => match serde_json::from_str::<Value>(text.trim()) {
                Ok(Value::Object(mut list)) if list.get("items").is_some_and(Value::is_array) => {
                    list.insert("state".into(), json!("ready"));
                    Value::Object(list)
                }
                _ => json!({ "state": "old_build" }),
            },
            // A runner before 0.22 has no such command and says so.
            Err(_) => json!({ "state": "old_build" }),
        };
        let mut kept = ITEMS.lock().unwrap();
        if kept.key == key {
            kept.busy = false;
            kept.value = Some(value);
        }
    });
    json!({ "state": "loading" })
}

/// A name of the F1 menu's file under the name the runner's rows have (`DARNER_`).
fn row_name(name: &str) -> String {
    match name.trim().strip_prefix("VICTORY_") {
        Some(rest) => format!("DARNER_{rest}"),
        None => name.trim().to_owned(),
    }
}

/// The F1 menu file's lines (last of a name wins), under the rows' names.
fn file_lines(text: &str) -> BTreeMap<String, String> {
    text.lines()
        .filter(|line| !line.trim_start().starts_with('#'))
        .filter_map(|line| line.split_once('='))
        .map(|(name, value)| (row_name(name), value.trim().to_owned()))
        .filter(|(name, _)| name.starts_with("DARNER_"))
        .collect()
}

/// Whether the window lists a row: the launcher's own choices (DLSS, frame generation, the cap,
/// the panel, the mouse, the folders) are in the Mode tab already, set by the launcher.
fn listed(var: &str) -> bool {
    let old = match var.strip_prefix("DARNER_") {
        Some(rest) => format!("VICTORY_{rest}"),
        None => return false,
    };
    !linko::menu_is_launchers(&old)
}

/// The F1 settings for the Mode tab: the rows (those the launcher does not set itself), and for
/// each what the next start gives it and from where: `options` (the player's own lines in
/// Launch options, which win), `f1` (the menu's file), `build` (the launch table), `default`.
pub(crate) fn view(language: &str, mode: &linko::Mode, card: &linko::Card, extra: &str) -> Value {
    let mut list = items(language);
    let Some(rows) = list.get_mut("items").and_then(Value::as_array_mut) else {
        return list;
    };
    rows.retain(|row| row.get("var").and_then(Value::as_str).is_some_and(listed));
    let file = file_lines(&std::fs::read_to_string(linko::menu_file()).unwrap_or_default());
    let table: BTreeMap<String, String> = linko::table_settings(mode, card)
        .into_iter()
        .map(|(name, value)| (row_name(&name), value))
        .collect();
    let own: BTreeMap<String, String> = extra
        .lines()
        .filter_map(|line| line.split_once('='))
        .map(|(name, value)| (row_name(name), value.trim().to_owned()))
        .collect();
    let mut values = serde_json::Map::new();
    for row in rows.iter() {
        let Some(var) = row.get("var").and_then(Value::as_str) else {
            continue;
        };
        let (value, from) = if let Some(value) = own.get(var) {
            (value.clone(), "options")
        } else if let Some(value) = file.get(var) {
            (value.clone(), "f1")
        } else if let Some(value) = table.get(var) {
            (value.clone(), "build")
        } else {
            (String::new(), "default")
        };
        values.insert(var.to_owned(), json!({ "value": value, "from": from }));
    }
    list["values"] = Value::Object(values);
    list
}

/// The F1 menu file's text with `var` set to `value` (`None`: its line taken out, so the build's
/// own value applies again), as the menu writes it: every other line kept in its place, a changed
/// row's line moved to the end, an empty value kept as "unset".
fn merged(previous: &str, var: &str, value: Option<&str>) -> String {
    let mut kept: Vec<(String, String)> = previous
        .lines()
        .filter(|line| !line.trim_start().starts_with('#'))
        .filter_map(|line| line.split_once('='))
        .map(|(name, value)| (row_name(name), value.trim().to_owned()))
        .filter(|(name, _)| name.starts_with("DARNER_") && name != var)
        .collect();
    if let Some(value) = value {
        kept.push((var.to_owned(), value.to_owned()));
    }
    let mut text = String::from(
        "# Saved by the F1 menu; applied over the play settings at every start (an empty value: unset).\r\n",
    );
    for (name, value) in &kept {
        text.push_str(&format!("{name}={value}\r\n"));
    }
    text
}

/// Sets one F1 row in the menu's file (`value` None: back to the build's own).
pub(crate) fn set(var: &str, value: Option<&str>) -> Result<(), String> {
    if !var.starts_with("DARNER_")
        || !var
            .bytes()
            .all(|byte| byte.is_ascii_uppercase() || byte.is_ascii_digit() || byte == b'_')
        || !listed(var)
    {
        return Err(format!(
            "{var} is not a setting of the F1 menu the launcher changes."
        ));
    }
    if value.is_some_and(|value| value.contains(['\r', '\n'])) {
        return Err("A value is one line.".into());
    }
    let file = linko::menu_file();
    let previous = std::fs::read_to_string(&file).unwrap_or_default();
    if let Some(folder) = file.parent() {
        std::fs::create_dir_all(folder).map_err(|e| e.to_string())?;
    }
    std::fs::write(&file, merged(&previous, var, value)).map_err(|e| e.to_string())
}

/// Takes every setting changed in F1 back to the build's own (the menu's RESET): the file keeps
/// nothing but its heading.
pub(crate) fn reset() -> Result<(), String> {
    let file = linko::menu_file();
    let previous = std::fs::read_to_string(&file).unwrap_or_default();
    let kept: Vec<(String, String)> = file_lines(&previous)
        .into_iter()
        .filter(|(name, _)| !listed(name))
        .collect();
    let mut text = merged("", "DARNER_", None);
    for (name, value) in kept {
        text.push_str(&format!("{name}={value}\r\n"));
    }
    std::fs::write(&file, text).map_err(|e| e.to_string())
}

/// NVIDIA's shader heap: the last answer of `nv-profile --status`, and whether a change is being
/// made (the administrator prompt is open).
static NV: Mutex<Kept> = Mutex::new(Kept {
    key: String::new(),
    busy: false,
    value: None,
});

/// What `nv-profile --status` said, read on a thread; `{"state": "loading"}` until then.
pub(crate) fn nv_status(again: bool) -> Value {
    let exe = linko::runner_exe();
    if !exe.is_file() {
        return json!({ "state": "not_installed" });
    }
    let mut kept = NV.lock().unwrap();
    if kept.busy {
        return json!({ "state": "busy" });
    }
    if !again {
        if let Some(value) = &kept.value {
            return value.clone();
        }
    }
    kept.busy = true;
    drop(kept);
    std::thread::spawn(move || {
        let value = nv_read(&exe, None);
        let mut kept = NV.lock().unwrap();
        kept.busy = false;
        kept.value = Some(value);
    });
    json!({ "state": "busy" })
}

/// `--status` now: the lines it printed, and the heap it names for the runner (MiB; 512 when
/// it is the driver's own).
fn nv_read(exe: &Path, note: Option<&str>) -> Value {
    match run_runner(exe, &["nv-profile", "--status"], &[]) {
        Ok(text) => {
            let lines: Vec<&str> = text
                .lines()
                .map(str::trim)
                .filter(|line| !line.is_empty())
                .collect();
            let mb = lines.iter().find_map(|line| {
                let at = line.find("shader heap")?;
                line[at..]
                    .split(|c: char| !c.is_ascii_digit())
                    .find(|part| !part.is_empty())
                    .and_then(|part| part.parse::<u32>().ok())
            });
            json!({ "state": "ready", "lines": lines, "mb": mb, "note": note })
        }
        Err(error) if error.contains("unrecognized subcommand") || error.contains("nv-profile") => {
            json!({ "state": "old_build" })
        }
        Err(error) => json!({ "state": "failed", "error": error, "note": note }),
    }
}

/// Sets NVIDIA's shader heap for the runner to `mb` MiB, or (None) removes the launcher's
/// profile: the runner runs as administrator (Windows asks the player), then the status is read
/// again. Not while the game runs: the driver reads the profile when the game starts.
pub(crate) fn nv_change(mb: Option<u32>) -> Result<(), String> {
    if let Some(mb) = mb {
        if mb != 1024 && mb != 2048 {
            return Err("The shader heap is 1024 or 2048 MiB.".into());
        }
    }
    let exe = linko::runner_exe();
    if !exe.is_file() {
        return Err("LinkoArts build is not installed.".into());
    }
    {
        let mut kept = NV.lock().unwrap();
        if kept.busy {
            return Ok(());
        }
        kept.busy = true;
    }
    std::thread::spawn(move || {
        let args = match mb {
            Some(mb) => format!("'nv-profile','--mb','{mb}'"),
            None => "'nv-profile','--remove'".to_owned(),
        };
        // The runner's path by a variable: a quote in it cannot break the command.
        let script = format!(
            "$ErrorActionPreference='Stop'; try {{ $p = Start-Process -FilePath $env:LINKO_RUNNER -ArgumentList {args} -Verb RunAs -WindowStyle Hidden -Wait -PassThru; exit $p.ExitCode }} catch {{ exit 1223 }}"
        );
        let mut command = std::process::Command::new("powershell.exe");
        command
            .args([
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                &script,
            ])
            .env("LINKO_RUNNER", &exe);
        hide_window(&mut command);
        let note = match command.status() {
            Ok(status) if status.success() => "done",
            // The prompt was answered No (or closed).
            Ok(status) if status.code() == Some(1223) => "cancelled",
            _ => "failed",
        };
        let value = nv_read(&exe, Some(note));
        let mut kept = NV.lock().unwrap();
        kept.busy = false;
        kept.value = Some(value);
    });
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_change_is_written_as_the_menu_writes_it() {
        let previous = "# heading\r\nDARNER_A=1\r\nVICTORY_B=2\r\nDARNER_C=3\r\n";
        assert_eq!(
            merged(previous, "DARNER_B", Some("")),
            "# Saved by the F1 menu; applied over the play settings at every start (an empty value: unset).\r\nDARNER_A=1\r\nDARNER_C=3\r\nDARNER_B=\r\n"
        );
        assert!(!merged(previous, "DARNER_A", None).contains("DARNER_A"));
    }

    #[test]
    fn the_file_is_read_under_the_rows_names() {
        let lines = file_lines(
            "# x\r\nVICTORY_TEXTURE_QUALITY=high\r\nDARNER_TEXTURE_QUALITY=low\r\nOTHER=1\r\n",
        );
        assert_eq!(
            lines.get("DARNER_TEXTURE_QUALITY").map(String::as_str),
            Some("low")
        );
        assert_eq!(lines.len(), 1);
    }

    #[test]
    fn the_launchers_own_choices_are_not_listed() {
        assert!(!listed("DARNER_MENU_DLSS"));
        assert!(!listed("DARNER_PANEL"));
        assert!(listed("DARNER_MENU_LANGUAGE"));
        assert!(listed("DARNER_TEXTURE_QUALITY"));
        assert!(!listed("VICTORY_TEXTURE_QUALITY"));
    }

    #[test]
    fn restart_words() {
        assert_eq!(Restart::parse("play\r\n"), Some(Restart::Play));
        assert_eq!(Restart::parse("preload"), Some(Restart::Preload));
        assert_eq!(Restart::parse("clear"), Some(Restart::Clear));
        assert_eq!(Restart::parse("other"), None);
    }
}
