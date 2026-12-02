// LinkoArts build's keys in Settings: the controls in groups, the ready-made layouts, the key a
// press in the window stands for, and a key's name. The launcher keeps and checks the keys
// (src-tauri/src/controller_keys.rs `LINKO_CONTROLS`, `set_linko_key`, `linko_layout`).
import type { ControllerControl } from "./types"

/** The controls, by what they are for, in the order Settings shows them. */
export const KEY_GROUPS = [
  { id: "move", controls: ["forward", "back", "left", "right", "sprint", "jump", "stealth"] },
  { id: "act", controls: ["action", "vehicle", "cover", "reload", "look_back"] },
  { id: "fight", controls: ["aim", "fire", "weapon_wheel"] },
  { id: "menus", controls: ["map", "pause", "dpad_up", "dpad_down", "dpad_left", "dpad_right"] },
  { id: "camera", controls: ["camera_up", "camera_down", "camera_left", "camera_right"] },
] as const

export type KeyGroupId = (typeof KEY_GROUPS)[number]["id"]
export type LinkoControlId = (typeof KEY_GROUPS)[number]["controls"][number]

export type LayoutId = "standard" | "esdf" | "arrows" | "crouch_c"

/** The ready-made layouts: the keys they move (the rest keep the build's own). */
export const LAYOUTS: readonly { id: LayoutId; keys: Partial<Record<LinkoControlId, number>> }[] = [
  { id: "standard", keys: {} },
  {
    id: "esdf",
    // The hand one key to the right: E S D F move, the keys they took go to G, T and W.
    keys: { forward: 0x45, left: 0x53, back: 0x44, right: 0x46, action: 0x47, vehicle: 0x54, cover: 0x57 },
  },
  {
    id: "arrows",
    // Mouse in the left hand: moving on the arrows, the rest on the right Shift, Ctrl and the number pad.
    keys: {
      forward: 0x26, back: 0x28, left: 0x25, right: 0x27,
      dpad_up: 0x68, dpad_down: 0x62, dpad_left: 0x64, dpad_right: 0x66,
      sprint: 0xa1, stealth: 0xa3, jump: 0x60, action: 0x65, vehicle: 0x69, cover: 0x67,
      reload: 0x61, look_back: 0x63, weapon_wheel: 0x6b, map: 0x6d,
    },
  },
  {
    id: "crouch_c",
    // Stealth on C as in many shooters; look back moves to B.
    keys: { stealth: 0x43, look_back: 0x42 },
  },
]

/** The layout the keys are, or null when they were set one by one. */
export function layoutOf(controls: ControllerControl[]): LayoutId | null {
  const moved = (keys: Partial<Record<string, number>>) =>
    controls.every((c) => c.key === (keys[c.id] ?? c.default_key))
  return LAYOUTS.find((l) => moved(l.keys))?.id ?? null
}

/** Virtual-key codes for `KeyboardEvent.code`: a letter by its place, as the build's runner reads it. */
const CODES: Record<string, number> = {
  Space: 0x20, Tab: 0x09, Escape: 0x1b, Enter: 0x0d, Backspace: 0x08, CapsLock: 0x14,
  ShiftLeft: 0xa0, ShiftRight: 0xa1, ControlLeft: 0xa2, ControlRight: 0xa3, AltLeft: 0xa4, AltRight: 0xa5,
  MetaLeft: 0x5b, MetaRight: 0x5c, ContextMenu: 0x5d,
  ArrowLeft: 0x25, ArrowUp: 0x26, ArrowRight: 0x27, ArrowDown: 0x28,
  PageUp: 0x21, PageDown: 0x22, End: 0x23, Home: 0x24, Insert: 0x2d, Delete: 0x2e,
  NumpadMultiply: 0x6a, NumpadAdd: 0x6b, NumpadSubtract: 0x6d, NumpadDecimal: 0x6e, NumpadDivide: 0x6f, NumpadEnter: 0x0d,
  Semicolon: 0xba, Equal: 0xbb, Comma: 0xbc, Minus: 0xbd, Period: 0xbe, Slash: 0xbf, Backquote: 0xc0,
  BracketLeft: 0xdb, Backslash: 0xdc, BracketRight: 0xdd, Quote: 0xde, IntlBackslash: 0xe2,
}

/** The key a press stands for: by its place for letters, digits and the number pad. */
export function keyOfEvent(code: string, keyCode: number): number {
  let m = /^Key([A-Z])$/.exec(code)
  if (m) return m[1].charCodeAt(0)
  m = /^Digit(\d)$/.exec(code)
  if (m) return 0x30 + Number(m[1])
  m = /^Numpad(\d)$/.exec(code)
  if (m) return 0x60 + Number(m[1])
  m = /^F(\d{1,2})$/.exec(code)
  if (m) return 0x6f + Number(m[1])
  return CODES[code] ?? keyCode
}

/** Keys the launcher refuses for a control (controller_keys.rs `linko_reserved`). */
export function reservedKey(key: number): boolean {
  return (
    key <= 0x08 || key === 0x0d || (key >= 0x10 && key <= 0x14) || key === 0x2c || (key >= 0x5b && key <= 0x5d) ||
    (key >= 0x70 && key <= 0x87) || key === 0x90 || key === 0x91 || key === 0xa4 || key === 0xa5 ||
    key === 0xdb || key === 0xdd || key >= 0xff
  )
}

/** Names that are the same in every language. */
const PRINTED: Record<number, string> = {
  // i18n-ignore: key names as keyboards print them
  0x09: "Tab", 0x1b: "Esc", 0x0d: "Enter", 0x08: "Backspace", 0x14: "Caps Lock",
  0x25: "←", 0x26: "↑", 0x27: "→", 0x28: "↓",
  // i18n-ignore: key names as keyboards print them
  0x21: "Page Up", 0x22: "Page Down", 0x23: "End", 0x24: "Home", 0x2d: "Insert", 0x2e: "Delete",
  0x6a: "Num *", 0x6b: "Num +", 0x6d: "Num −", 0x6e: "Num .", 0x6f: "Num /",
  0xba: ";", 0xbb: "=", 0xbc: ",", 0xbd: "-", 0xbe: ".", 0xbf: "/", 0xc0: "`", 0xdb: "[", 0xdc: "\\", 0xdd: "]", 0xde: "'", 0xe2: "\\",
}

/** Which of the named keys `key` is, for a translated name; null when it is printed or a character. */
export type NamedKey = "space" | "lshift" | "rshift" | "lctrl" | "rctrl" | "lalt" | "ralt"

export function keyName(key: number): { text: string } | { named: NamedKey } | { unknown: number } {
  const named: Record<number, NamedKey> = { 0x20: "space", 0xa0: "lshift", 0xa1: "rshift", 0xa2: "lctrl", 0xa3: "rctrl", 0xa4: "lalt", 0xa5: "ralt" }
  if (named[key]) return { named: named[key] }
  if (PRINTED[key]) return { text: PRINTED[key] }
  if ((key >= 0x30 && key <= 0x39) || (key >= 0x41 && key <= 0x5a)) return { text: String.fromCharCode(key) }
  // i18n-ignore: key names as keyboards print them
  if (key >= 0x60 && key <= 0x69) return { text: `Num ${key - 0x60}` }
  if (key >= 0x70 && key <= 0x87) return { text: `F${key - 0x6f}` }
  return { unknown: key }
}
