//! Keyboard keys for the game's controller controls.
//!
//! VIctory's input layer reads a pad from the keyboard when no controller is connected:
//! a fixed table maps keys to pad buttons and sticks. Here the player can give each of
//! those controls another key. While the game window is in front, a low-level keyboard
//! hook sends the layer's own key for the control whose key was pressed. Off by default.
//! Only Windows has the hook; elsewhere the settings are kept and nothing is sent.
//!
//! LinkoArts build has a table of its own ([`LINKO_CONTROLS`]): its runner's keys, named by what
//! they do in the game. Its keys are kept apart from the table above and are used only while the
//! build's own runner is in front, so they change nothing for another build.

use std::collections::BTreeMap;

/// One control the layer reads from the keyboard, with the key the layer uses for it.
pub struct Control {
    pub id: &'static str,
    pub label: &'static str,
    /// Windows virtual-key code the layer reads (the same as the browser's keyCode).
    pub default_key: u16,
}

pub const CONTROLS: &[Control] = &[
    Control {
        id: "menu",
        label: "Menu",
        default_key: 0x1B,
    },
    Control {
        id: "view",
        label: "View",
        default_key: 0x09,
    },
    Control {
        id: "a",
        label: "A",
        default_key: 0x0D,
    },
    Control {
        id: "b",
        label: "B",
        default_key: 0x08,
    },
    Control {
        id: "x",
        label: "X",
        default_key: 0x58,
    },
    Control {
        id: "y",
        label: "Y",
        default_key: 0x59,
    },
    Control {
        id: "up",
        label: "D-pad up",
        default_key: 0x26,
    },
    Control {
        id: "down",
        label: "D-pad down",
        default_key: 0x28,
    },
    Control {
        id: "left",
        label: "D-pad left",
        default_key: 0x25,
    },
    Control {
        id: "right",
        label: "D-pad right",
        default_key: 0x27,
    },
    Control {
        id: "left_shoulder",
        label: "Left shoulder",
        default_key: 0x51,
    },
    Control {
        id: "right_shoulder",
        label: "Right shoulder",
        default_key: 0x45,
    },
    Control {
        id: "left_stick_click",
        label: "Left stick click",
        default_key: 0x46,
    },
    Control {
        id: "right_stick_click",
        label: "Right stick click",
        default_key: 0x48,
    },
    Control {
        id: "left_stick_up",
        label: "Left stick up",
        default_key: 0x57,
    },
    Control {
        id: "left_stick_left",
        label: "Left stick left",
        default_key: 0x41,
    },
    Control {
        id: "left_stick_down",
        label: "Left stick down",
        default_key: 0x53,
    },
    Control {
        id: "left_stick_right",
        label: "Left stick right",
        default_key: 0x44,
    },
    Control {
        id: "right_stick_up",
        label: "Right stick up",
        default_key: 0x49,
    },
    Control {
        id: "right_stick_left",
        label: "Right stick left",
        default_key: 0x4A,
    },
    Control {
        id: "right_stick_down",
        label: "Right stick down",
        default_key: 0x4B,
    },
    Control {
        id: "right_stick_right",
        label: "Right stick right",
        default_key: 0x4C,
    },
    Control {
        id: "left_trigger",
        label: "Left trigger",
        default_key: 0x5A,
    },
    Control {
        id: "right_trigger",
        label: "Right trigger",
        default_key: 0x43,
    },
];

pub fn control(id: &str) -> Option<&'static Control> {
    CONTROLS.iter().find(|c| c.id == id)
}

/// The key the player uses for a control: their own, else the layer's.
pub fn key_of(bindings: &BTreeMap<String, u16>, control: &Control) -> u16 {
    bindings
        .get(control.id)
        .copied()
        .unwrap_or(control.default_key)
}

/// Whether `key` may be given to control `id`: a real key, and not one another control uses.
pub fn check_key(bindings: &BTreeMap<String, u16>, id: &str, key: u16) -> Result<(), String> {
    // 0 and 0xFF are not keys; the rest stay with Windows or are modifiers the game needs.
    const RESERVED: &[u16] = &[
        0x03, 0x10, 0x11, 0x12, 0x14, 0x2C, 0x5B, 0x5C, 0x5D, 0x90, 0x91, 0xA0, 0xA1, 0xA2, 0xA3,
        0xA4, 0xA5,
    ];
    if key == 0 || key == 0xFF || RESERVED.contains(&key) {
        return Err("That key cannot be used for a controller control.".into());
    }
    for other in CONTROLS.iter().filter(|c| c.id != id) {
        if key_of(bindings, other) == key {
            return Err(format!("{} already uses that key.", other.label));
        }
    }
    Ok(())
}

/// What the game should see for a key the player pressed.
#[cfg_attr(not(windows), allow(dead_code))]
#[derive(Debug, PartialEq, Eq)]
pub enum Step {
    /// Unchanged: the key reaches the game as pressed.
    Pass,
    /// The layer's key for the control the player pressed.
    Send(u16),
    /// Nothing: the key is the layer's own key for a control the player moved elsewhere.
    Swallow,
}

/// The generic table's [`translate_in`] (the hook picks the table itself).
#[cfg(test)]
pub fn translate(bindings: &BTreeMap<String, u16>, pressed: u16) -> Step {
    translate_in(CONTROLS, bindings, pressed)
}

/// [`translate`] for the controls of `table`.
#[cfg_attr(not(windows), allow(dead_code))]
pub fn translate_in(table: &[Control], bindings: &BTreeMap<String, u16>, pressed: u16) -> Step {
    if let Some(control) = table.iter().find(|c| key_of(bindings, c) == pressed) {
        return if control.default_key == pressed {
            Step::Pass
        } else {
            Step::Send(control.default_key)
        };
    }
    if table.iter().any(|c| c.default_key == pressed) {
        Step::Swallow
    } else {
        Step::Pass
    }
}

/// LinkoArts build's keyboard: every key its runner reads for the stand-in pad (the build's
/// `fallback_key` in crates/victory-core/src/pad.rs, and E beside it in gameinput.rs), named by
/// what it does on foot and at the wheel. The runner reads a letter by its place on the keyboard
/// (W is where a US keyboard has W, also on AZERTY), so these letters are places too.
pub const LINKO_CONTROLS: &[Control] = &[
    Control {
        id: "forward",
        label: "Forward / throttle",
        default_key: 0x57,
    },
    Control {
        id: "back",
        label: "Back / brake and reverse",
        default_key: 0x53,
    },
    Control {
        id: "left",
        label: "Left / steer left",
        default_key: 0x41,
    },
    Control {
        id: "right",
        label: "Right / steer right",
        default_key: 0x44,
    },
    Control {
        id: "sprint",
        label: "Sprint / lean forward",
        default_key: 0xA0,
    },
    Control {
        id: "jump",
        label: "Jump / handbrake",
        default_key: 0x20,
    },
    Control {
        id: "stealth",
        label: "Stealth / lean back",
        default_key: 0xA2,
    },
    Control {
        id: "cover",
        label: "Cover",
        default_key: 0x51,
    },
    Control {
        id: "action",
        label: "Action / horn",
        default_key: 0x45,
    },
    Control {
        id: "vehicle",
        label: "Get in and out of a vehicle",
        default_key: 0x46,
    },
    Control {
        id: "reload",
        label: "Reload, melee",
        default_key: 0x52,
    },
    Control {
        id: "aim",
        label: "Aim (left trigger)",
        default_key: 0x5A,
    },
    Control {
        id: "fire",
        label: "Fire (right trigger)",
        default_key: 0x58,
    },
    Control {
        id: "weapon_wheel",
        label: "Weapon wheel",
        default_key: 0x09,
    },
    Control {
        id: "look_back",
        label: "Look back",
        default_key: 0x43,
    },
    Control {
        id: "map",
        label: "Map (View)",
        default_key: 0x56,
    },
    Control {
        id: "pause",
        label: "Pause menu",
        default_key: 0x1B,
    },
    Control {
        id: "dpad_up",
        label: "D-pad up",
        default_key: 0x26,
    },
    Control {
        id: "dpad_down",
        label: "D-pad down",
        default_key: 0x28,
    },
    Control {
        id: "dpad_left",
        label: "D-pad left",
        default_key: 0x25,
    },
    Control {
        id: "dpad_right",
        label: "D-pad right",
        default_key: 0x27,
    },
    Control {
        id: "camera_up",
        label: "Camera up (keys)",
        default_key: 0x49,
    },
    Control {
        id: "camera_down",
        label: "Camera down (keys)",
        default_key: 0x4B,
    },
    Control {
        id: "camera_left",
        label: "Camera left (keys)",
        default_key: 0x4A,
    },
    Control {
        id: "camera_right",
        label: "Camera right (keys)",
        default_key: 0x4C,
    },
];

pub fn linko_control(id: &str) -> Option<&'static Control> {
    LINKO_CONTROLS.iter().find(|c| c.id == id)
}

/// Each letter's scan code (set 1) on a US keyboard: the places the build's runner reads.
const US_LETTERS: [(u16, u8); 26] = [
    (0x1E, b'A'),
    (0x30, b'B'),
    (0x2E, b'C'),
    (0x20, b'D'),
    (0x12, b'E'),
    (0x21, b'F'),
    (0x22, b'G'),
    (0x23, b'H'),
    (0x17, b'I'),
    (0x24, b'J'),
    (0x25, b'K'),
    (0x26, b'L'),
    (0x32, b'M'),
    (0x31, b'N'),
    (0x18, b'O'),
    (0x19, b'P'),
    (0x10, b'Q'),
    (0x13, b'R'),
    (0x1F, b'S'),
    (0x14, b'T'),
    (0x16, b'U'),
    (0x2F, b'V'),
    (0x11, b'W'),
    (0x2D, b'X'),
    (0x15, b'Y'),
    (0x2C, b'Z'),
];

/// The key a press is for LinkoArts build: a letter key by its place (the letter a US keyboard
/// has there), the rest by the virtual key. Extended keys (media keys share letters' scan codes)
/// are never letters.
#[cfg_attr(not(windows), allow(dead_code))]
pub fn by_place(vk: u16, scan: u16, extended: bool) -> u16 {
    if extended {
        return vk;
    }
    US_LETTERS
        .iter()
        .find(|(code, _)| *code == scan)
        .map_or(vk, |&(_, letter)| u16::from(letter))
}

/// The US scan code of letter `vk`, for a key sent to the build's runner.
#[cfg_attr(not(windows), allow(dead_code))]
fn letter_scan(vk: u16) -> Option<u16> {
    US_LETTERS
        .iter()
        .find(|(_, letter)| u16::from(*letter) == vk)
        .map(|&(code, _)| code)
}

/// Keys LinkoArts build's controls cannot take: mouse buttons, the system's keys, the runner's
/// own keys (F1-F12, `[` and `]`) and Enter and Backspace, which choose and go back in its menus.
fn linko_reserved(key: u16) -> bool {
    matches!(
        key,
        0x00..=0x07 | 0x08 | 0x0D | 0x10..=0x14 | 0x2C | 0x5B..=0x5D | 0x70..=0x87 | 0x90 | 0x91
            | 0xA4 | 0xA5 | 0xDB | 0xDD | 0xFF
    ) || key > 0xFF
}

/// Whether LinkoArts build's control may take `key`, with the reason when not.
pub fn check_linko_key(key: u16) -> Result<(), String> {
    if linko_reserved(key) {
        Err("That key stays with the system or the build: F1-F12, Enter, Backspace, [ and ], Alt, Windows and the lock keys cannot be given to a control.".into())
    } else {
        Ok(())
    }
}

/// The keys kept: only those that differ from the build's own.
fn linko_normal(bindings: &mut BTreeMap<String, u16>) {
    bindings.retain(|id, key| linko_control(id).is_some_and(|c| c.default_key != *key));
}

/// Gives control `id` of LinkoArts build `key` (none: its own key again). A control that had
/// that key takes the one `id` had, so two controls never share a key.
pub fn set_linko_key(
    bindings: &mut BTreeMap<String, u16>,
    id: &str,
    key: Option<u16>,
) -> Result<(), String> {
    let control = linko_control(id).ok_or_else(|| format!("There is no control {id}."))?;
    let key = key.unwrap_or(control.default_key);
    check_linko_key(key)?;
    let old = key_of(bindings, control);
    if let Some(other) = LINKO_CONTROLS
        .iter()
        .find(|c| c.id != id && key_of(bindings, c) == key)
    {
        bindings.insert(other.id.to_owned(), old);
    }
    bindings.insert(id.to_owned(), key);
    linko_normal(bindings);
    Ok(())
}

/// A whole layout for LinkoArts build (a ready-made one): every key allowed, no key twice.
pub fn linko_layout(keys: &BTreeMap<String, u16>) -> Result<BTreeMap<String, u16>, String> {
    for (id, key) in keys {
        linko_control(id).ok_or_else(|| format!("There is no control {id}."))?;
        check_linko_key(*key)?;
    }
    let mut seen = std::collections::BTreeSet::new();
    for control in LINKO_CONTROLS {
        if !seen.insert(key_of(keys, control)) {
            return Err(format!("Two controls share the key of {}.", control.label));
        }
    }
    let mut out = keys.clone();
    linko_normal(&mut out);
    Ok(out)
}

#[cfg(windows)]
mod hook {
    use super::{by_place, letter_scan, translate_in, Control, Step, CONTROLS, LINKO_CONTROLS};
    use std::collections::{BTreeMap, HashMap};
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::{Mutex, Once};
    use windows_sys::Win32::Foundation::{CloseHandle, LPARAM, LRESULT, WPARAM};
    use windows_sys::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_QUERY_LIMITED_INFORMATION,
    };
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
        MapVirtualKeyW, SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT,
        KEYEVENTF_EXTENDEDKEY, KEYEVENTF_KEYUP, MAPVK_VK_TO_VSC,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        CallNextHookEx, GetForegroundWindow, GetMessageW, GetWindowThreadProcessId,
        SetWindowsHookExW, KBDLLHOOKSTRUCT, LLKHF_EXTENDED, LLKHF_INJECTED, MSG, WH_KEYBOARD_LL,
        WM_KEYDOWN, WM_KEYUP, WM_SYSKEYDOWN, WM_SYSKEYUP,
    };

    /// The program name of a VIctory build the player added: every one starts `victory.exe`.
    const GAME_EXE: &str = "victory.exe";

    /// Whether any profile is on.
    static ENABLED: AtomicBool = AtomicBool::new(false);
    static HOOK_STARTED: Once = Once::new();

    /// The keys of one kind of build: on or off, its program's name, its table and the player's keys.
    struct Profile {
        on: bool,
        exe: String,
        table: &'static [Control],
        bindings: BTreeMap<String, u16>,
        /// Letters count by their place (LinkoArts build's runner reads them so).
        by_place: bool,
    }

    struct State {
        generic: Profile,
        linko: Profile,
        /// Keys held down whose presses were changed, and what each sent. Kept across
        /// settings changes, so the release is always seen and nothing stays pressed.
        held: HashMap<u16, (Step, bool)>,
    }

    static STATE: Mutex<Option<State>> = Mutex::new(None);

    fn lock() -> std::sync::MutexGuard<'static, Option<State>> {
        STATE.lock().unwrap_or_else(|e| e.into_inner())
    }

    fn with_state(change: impl FnOnce(&mut State)) {
        let on = {
            let mut guard = lock();
            let state = guard.get_or_insert_with(|| State {
                generic: Profile {
                    on: false,
                    exe: GAME_EXE.into(),
                    table: CONTROLS,
                    bindings: BTreeMap::new(),
                    by_place: false,
                },
                linko: Profile {
                    on: false,
                    exe: String::new(),
                    table: LINKO_CONTROLS,
                    bindings: BTreeMap::new(),
                    by_place: true,
                },
                held: HashMap::new(),
            });
            change(state);
            state.generic.on || state.linko.on
        };
        ENABLED.store(on, Ordering::Relaxed);
        if on {
            HOOK_STARTED.call_once(|| {
                std::thread::spawn(|| unsafe {
                    let hook = SetWindowsHookExW(
                        WH_KEYBOARD_LL,
                        Some(keyboard_hook),
                        std::ptr::null_mut(),
                        0,
                    );
                    if hook.is_null() {
                        return;
                    }
                    let mut message: MSG = std::mem::zeroed();
                    // The hook runs on this thread, so it needs a message loop for as long as the launcher runs.
                    while GetMessageW(&mut message, std::ptr::null_mut(), 0, 0) > 0 {}
                });
            });
        }
    }

    pub fn configure(on: bool, bindings: BTreeMap<String, u16>) {
        with_state(|state| {
            state.generic.on = on;
            state.generic.bindings = bindings;
        });
    }

    pub fn configure_linko(bindings: BTreeMap<String, u16>, exe: String) {
        with_state(|state| {
            state.linko.on = !bindings.is_empty() && !exe.is_empty();
            state.linko.exe = exe.to_ascii_lowercase();
            state.linko.bindings = bindings;
        });
    }

    unsafe extern "system" fn keyboard_hook(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
        if code >= 0 {
            let info = &*(lparam as *const KBDLLHOOKSTRUCT);
            let message = wparam as u32;
            let down = message == WM_KEYDOWN || message == WM_SYSKEYDOWN;
            let up = message == WM_KEYUP || message == WM_SYSKEYUP;
            // Keys this hook sent are flagged injected: letting them through avoids a loop.
            if (down || up) && info.flags & LLKHF_INJECTED == 0 {
                let key = info.vkCode as u16;
                // A release is always handled, so a key pressed in the game cannot stay down
                // when the focus moves away or the setting changes.
                let consumed = if up {
                    release(key)
                } else {
                    ENABLED.load(Ordering::Relaxed)
                        && press(key, info.scanCode as u16, info.flags & LLKHF_EXTENDED != 0)
                };
                if consumed {
                    return 1;
                }
            }
        }
        CallNextHookEx(std::ptr::null_mut(), code, wparam, lparam)
    }

    /// A key went down. Returns true when the key is consumed.
    fn press(key: u16, scan: u16, extended: bool) -> bool {
        let Some(front) = (unsafe { program_in_front() }) else {
            return false;
        };
        let mut guard = lock();
        let Some(state) = guard.as_mut() else {
            return false;
        };
        if state.held.contains_key(&key) {
            return true;
        }
        let profile = if state.linko.on && front == state.linko.exe {
            &state.linko
        } else if state.generic.on && front == state.generic.exe {
            &state.generic
        } else {
            return false;
        };
        let pressed = if profile.by_place {
            by_place(key, scan, extended)
        } else {
            key
        };
        let by_place = profile.by_place;
        match translate_in(profile.table, &profile.bindings, pressed) {
            Step::Pass => false,
            Step::Send(sent) => {
                state.held.insert(key, (Step::Send(sent), by_place));
                drop(guard);
                // SAFETY: SendInput with one well-formed input.
                unsafe { send(sent, true, by_place) };
                true
            }
            Step::Swallow => {
                state.held.insert(key, (Step::Swallow, false));
                true
            }
        }
    }

    /// A key went up. Releases what its press sent. Returns true when the key is consumed.
    fn release(key: u16) -> bool {
        let mut guard = lock();
        let Some(state) = guard.as_mut() else {
            return false;
        };
        match state.held.remove(&key) {
            None => false,
            Some((Step::Send(sent), by_place)) => {
                drop(guard);
                // SAFETY: as above.
                unsafe { send(sent, false, by_place) };
                true
            }
            Some(_) => true,
        }
    }

    /// The program name of the window in front, in lower case.
    unsafe fn program_in_front() -> Option<String> {
        let window = GetForegroundWindow();
        if window.is_null() {
            return None;
        }
        let mut pid = 0u32;
        GetWindowThreadProcessId(window, &mut pid);
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if process.is_null() {
            return None;
        }
        let mut buffer = [0u16; 1024];
        let mut length = buffer.len() as u32;
        let named = QueryFullProcessImageNameW(process, 0, buffer.as_mut_ptr(), &mut length) != 0;
        CloseHandle(process);
        if !named {
            return None;
        }
        let path = String::from_utf16_lossy(&buffer[..length as usize]);
        std::path::Path::new(&path)
            .file_name()
            .map(|name| name.to_string_lossy().to_ascii_lowercase())
    }

    /// Sends `key` down or up. A letter for LinkoArts build's runner goes with the scan code of
    /// its place on a US keyboard, as that runner reads letters.
    unsafe fn send(key: u16, down: bool, letters_by_place: bool) {
        // Arrows, paging, insert and delete are extended keys.
        let extended = matches!(key, 0x21..=0x28 | 0x2D | 0x2E);
        let mut flags = 0;
        if !down {
            flags |= KEYEVENTF_KEYUP;
        }
        if extended {
            flags |= KEYEVENTF_EXTENDEDKEY;
        }
        let scan = letter_scan(key)
            .filter(|_| letters_by_place)
            .unwrap_or_else(|| MapVirtualKeyW(u32::from(key), MAPVK_VK_TO_VSC) as u16);
        let input = INPUT {
            r#type: INPUT_KEYBOARD,
            Anonymous: INPUT_0 {
                ki: KEYBDINPUT {
                    wVk: key,
                    wScan: scan,
                    dwFlags: flags,
                    time: 0,
                    dwExtraInfo: 0,
                },
            },
        };
        SendInput(1, &input, std::mem::size_of::<INPUT>() as i32);
    }
}

/// Applies the player's settings: whether the keys are on, and their key choices.
pub fn configure(on: bool, bindings: &BTreeMap<String, u16>) {
    #[cfg(windows)]
    hook::configure(on, bindings.clone());
    #[cfg(not(windows))]
    let _ = (on, bindings);
}

/// Applies LinkoArts build's keys: used only while `exe` (its runner's program name) is in
/// front, and only when some key differs from the build's own.
pub fn configure_linko(bindings: &BTreeMap<String, u16>, exe: &str) {
    #[cfg(windows)]
    hook::configure_linko(bindings.clone(), exe.to_owned());
    #[cfg(not(windows))]
    let _ = (bindings, exe);
}

#[cfg(test)]
mod tests {
    use super::*;

    fn bind(pairs: &[(&str, u16)]) -> BTreeMap<String, u16> {
        pairs
            .iter()
            .map(|(id, key)| (id.to_string(), *key))
            .collect()
    }

    #[test]
    fn with_no_changes_every_key_passes() {
        let none = BTreeMap::new();
        assert_eq!(translate(&none, 0x0D), Step::Pass);
        assert_eq!(translate(&none, 0x46), Step::Pass);
        assert_eq!(translate(&none, 0x20), Step::Pass);
    }

    #[test]
    fn a_moved_control_sends_the_layers_key_and_its_old_key_is_swallowed() {
        // A (Enter in the layer) moved to F: F sends Enter, Enter itself is swallowed,
        // and other keys are untouched.
        let moved = bind(&[("a", 0x46)]);
        assert_eq!(translate(&moved, 0x46), Step::Send(0x0D));
        assert_eq!(translate(&moved, 0x0D), Step::Swallow);
        assert_eq!(translate(&moved, 0x58), Step::Pass);
    }

    #[test]
    fn a_key_already_in_use_is_refused_and_a_freed_key_is_allowed() {
        let none = BTreeMap::new();
        // X is the layer's X key for control x: another control cannot take it.
        assert!(check_key(&none, "a", 0x58).is_err());
        // Once X moves to K, X is free for another control.
        let moved = bind(&[("x", 0x4B)]);
        assert!(check_key(&moved, "a", 0x58).is_ok());
        // Keys the layer never reads for a control are not refused for that reason.
        assert!(check_key(&none, "a", 0x20).is_ok());
        assert!(check_key(&none, "a", 0).is_err());
        // Modifiers, Windows and lock keys stay with the system.
        assert!(check_key(&none, "a", 0x12).is_err());
        assert!(check_key(&none, "a", 0x5B).is_err());
    }

    #[test]
    fn linko_letters_count_by_their_place() {
        // AZERTY: the key in W's place prints Z (virtual key 0x5A); it is W for the runner.
        assert_eq!(by_place(0x5A, 0x11, false), 0x57);
        // Arrows and a media key that shares a letter's scan code stay what they are.
        assert_eq!(by_place(0x26, 0x48, true), 0x26);
        assert_eq!(by_place(0xAD, 0x20, true), 0xAD);
        assert_eq!(letter_scan(0x57), Some(0x11));
        assert_eq!(letter_scan(0x20), None);
    }

    #[test]
    fn linko_moved_forward_sends_w_and_w_alone_is_swallowed() {
        let mut keys = BTreeMap::new();
        // Forward on the up arrow: the d-pad's up takes W.
        set_linko_key(&mut keys, "forward", Some(0x26)).unwrap();
        assert_eq!(keys.get("forward"), Some(&0x26));
        assert_eq!(keys.get("dpad_up"), Some(&0x57));
        assert_eq!(translate_in(LINKO_CONTROLS, &keys, 0x26), Step::Send(0x57));
        assert_eq!(translate_in(LINKO_CONTROLS, &keys, 0x57), Step::Send(0x26));
        assert_eq!(translate_in(LINKO_CONTROLS, &keys, 0x20), Step::Pass);
    }

    #[test]
    fn linko_reset_swaps_back_and_leaves_nothing_stored() {
        let mut keys = BTreeMap::new();
        set_linko_key(&mut keys, "forward", Some(0x26)).unwrap();
        set_linko_key(&mut keys, "forward", None).unwrap();
        assert!(keys.is_empty(), "{keys:?}");
    }

    #[test]
    fn linko_refuses_the_builds_and_the_systems_keys() {
        let mut keys = BTreeMap::new();
        for key in [0x70, 0x72, 0x0D, 0x08, 0xDB, 0xDD, 0xA4, 0x5B, 0x01] {
            assert!(
                set_linko_key(&mut keys, "jump", Some(key)).is_err(),
                "{key:#x}"
            );
        }
        assert!(
            set_linko_key(&mut keys, "jump", Some(0xA1)).is_ok(),
            "right Shift"
        );
        assert!(set_linko_key(&mut keys, "nothing", Some(0x47)).is_err());
    }

    #[test]
    fn linko_layout_refuses_a_key_twice() {
        let twice: BTreeMap<String, u16> = [("forward".to_string(), 0x20)].into_iter().collect();
        assert!(linko_layout(&twice).is_err(), "Space is jump's");
        let arrows: BTreeMap<String, u16> = [
            ("forward", 0x26),
            ("back", 0x28),
            ("left", 0x25),
            ("right", 0x27),
            ("dpad_up", 0x68),
            ("dpad_down", 0x62),
            ("dpad_left", 0x64),
            ("dpad_right", 0x66),
            ("jump", 0x20),
        ]
        .into_iter()
        .map(|(id, key)| (id.to_string(), key))
        .collect();
        let out = linko_layout(&arrows).unwrap();
        assert!(!out.contains_key("jump"), "its own key is not stored");
        assert_eq!(out.len(), 8);
    }

    #[test]
    fn linko_controls_have_distinct_keys_the_runner_reads() {
        for (i, a) in LINKO_CONTROLS.iter().enumerate() {
            assert!(!linko_reserved(a.default_key), "{}", a.id);
            for b in &LINKO_CONTROLS[i + 1..] {
                assert_ne!(a.default_key, b.default_key, "{} and {}", a.id, b.id);
                assert_ne!(a.id, b.id);
            }
        }
    }

    #[test]
    fn every_control_has_a_distinct_default_key() {
        for (i, a) in CONTROLS.iter().enumerate() {
            for b in &CONTROLS[i + 1..] {
                assert_ne!(a.default_key, b.default_key, "{} and {}", a.id, b.id);
            }
        }
    }
}
