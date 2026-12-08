/**
 * How the launcher reads the player's own lines («Ваши параметры») of LinkoArts build, as
 * `player_switch` in src-tauri/src/launcher/linko.rs does: `VICTORY_NAME=value`, and the names the
 * build's log advises (`LARP_`, `DARNER_`, also after `--set ` and between backticks), passed as
 * the `VICTORY_` switch of the same name. Keep the two in step.
 */

/** What a line sets: the switch's name as passed, or null for a line that sets nothing. */
export function playerSwitch(line: string): { name: string; value: string } | null {
  let text = line.trim().replace(/^`+|`+$/g, "").trim()
  if (text.startsWith("--set ")) text = text.slice("--set ".length).trimStart()
  const at = text.indexOf("=")
  if (at < 0) return null
  let name = text.slice(0, at).trim()
  for (const prefix of ["LARP_", "DARNER_"]) {
    if (name.startsWith(prefix)) {
      name = `VICTORY_${name.slice(prefix.length)}`
      break
    }
  }
  const known = ["VICTORY_", "KLBF_"].some((prefix) => name.length > prefix.length && name.startsWith(prefix))
  if (!known || name === "KLBF_LAUNCHER" || !/^[A-Z0-9_]+$/.test(name)) return null
  return { name, value: text.slice(at + 1).trim() }
}

/** A written line and what becomes of it: passed as written, passed under another name, or skipped. */
export type LineFate = { line: string; kind: "skipped" } | { line: string; kind: "renamed"; name: string }

/** The non-empty lines the launcher skips or passes under another name; lines passed as written are left out. */
export function lineFates(text: string): LineFate[] {
  const fates: LineFate[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (line === "") continue
    const taken = playerSwitch(line)
    if (!taken) fates.push({ line, kind: "skipped" })
    else if (!line.startsWith(`${taken.name}=`) && !line.startsWith(`${taken.name} `)) fates.push({ line, kind: "renamed", name: taken.name })
  }
  return fates
}
