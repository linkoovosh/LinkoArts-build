// The question at Play (gamepad or keyboard) and the gamepad's button check, without the window:
// what each answer writes into the build's F10 menu file, and how a press is judged.
// The window reads pads through the browser's Gamepad API, in the "standard" layout, which is
// the layout of an Xbox pad as the game reads it (XInput): button 0 is A, 1 B, 2 X, 3 Y and so on.

/** How the player plays: with a gamepad, or with the keyboard and mouse. */
export type InputChoice = "pad" | "keys"

/** The buttons the game draws: Xbox letters or PlayStation symbols. */
export type PadStyle = "xbox" | "playstation"

/** What the answer writes into the build's F10 menu file (`set_linko_input`). */
export interface InputPlan {
  controls: "auto" | "mnk" | "pad"
  prompts: "auto" | "xbox" | "playstation" | "keys" | "live"
}

/**
 * The menu's start options for an answer. A gamepad keeps the keyboard and mouse working too
 * (larp's `auto`: the pad wins while it is used) and shows the pad's own buttons; the keyboard
 * shows its keys. A pad not seen yet leaves the buttons to the game (`auto`): at its start it
 * shows PlayStation symbols for a DualSense or DualShock 4, Xbox letters for another pad.
 * With `live` the buttons follow the device used last (builds 0.32 and newer: the pad's after a
 * pad, keys after the keyboard or mouse); the choice then only says how the start begins.
 */
export function inputPlan(choice: InputChoice, style: PadStyle | null, live = false): InputPlan {
  if (choice === "keys") return { controls: "mnk", prompts: live ? "live" : "keys" }
  return { controls: "auto", prompts: live ? "live" : (style ?? "auto") }
}

/** A PlayStation pad (Sony's vendor id, 054c, or its name) or another (Xbox prompts). */
export function padStyle(id: string): PadStyle {
  return /vendor:\s*054c|dualsense|dualshock|playstation/i.test(id) ? "playstation" : "xbox"
}

/** One step of the check: a button by its index in the standard layout, or a stick by its axes. */
export type PadStep =
  | { id: PadStepId; kind: "button"; index: number }
  | { id: PadStepId; kind: "stick"; axes: [number, number] }

export type PadStepId =
  | "a" | "b" | "x" | "y" | "lb" | "rb" | "lt" | "rt" | "view" | "menu" | "ls" | "rs"
  | "up" | "down" | "left" | "right" | "left_stick" | "right_stick"

export const PAD_STEPS: readonly PadStep[] = [
  { id: "a", kind: "button", index: 0 },
  { id: "b", kind: "button", index: 1 },
  { id: "x", kind: "button", index: 2 },
  { id: "y", kind: "button", index: 3 },
  { id: "lb", kind: "button", index: 4 },
  { id: "rb", kind: "button", index: 5 },
  { id: "lt", kind: "button", index: 6 },
  { id: "rt", kind: "button", index: 7 },
  { id: "view", kind: "button", index: 8 },
  { id: "menu", kind: "button", index: 9 },
  { id: "ls", kind: "button", index: 10 },
  { id: "rs", kind: "button", index: 11 },
  { id: "up", kind: "button", index: 12 },
  { id: "down", kind: "button", index: 13 },
  { id: "left", kind: "button", index: 14 },
  { id: "right", kind: "button", index: 15 },
  { id: "left_stick", kind: "stick", axes: [0, 1] },
  { id: "right_stick", kind: "stick", axes: [2, 3] },
]

/** A press: a button past half its travel (the triggers are analogue), a stick past this. */
const PRESSED = 0.5
const STICK_MOVED = 0.6

/** What a pad shows at one moment: each button pressed or not, and its sticks. */
export interface PadReading {
  buttons: boolean[]
  axes: number[]
}

export function reading(pad: { buttons: readonly { pressed: boolean; value: number }[]; axes: readonly number[] }): PadReading {
  return {
    buttons: pad.buttons.map((b) => b.pressed || b.value > PRESSED),
    axes: [...pad.axes],
  }
}

/** The step a reading shows: the first button pressed, else the stick moved; null when nothing is. */
export function stepOf(r: PadReading): PadStepId | null {
  for (const step of PAD_STEPS) {
    if (step.kind === "button" && r.buttons[step.index]) return step.id
  }
  for (const step of PAD_STEPS) {
    if (step.kind === "stick" && step.axes.some((axis) => Math.abs(r.axes[axis] ?? 0) > STICK_MOVED)) return step.id
  }
  return null
}

/** Whether nothing on the pad is pressed or moved (the check waits for this between steps). */
export function atRest(r: PadReading): boolean {
  return stepOf(r) === null && !r.buttons.some(Boolean)
}

/** One answered step of the check: what was asked and what the pad said (null: skipped). */
export interface PadAnswer {
  asked: PadStepId
  got: PadStepId | null
}

/** The steps whose press was another button or stick (skipped ones are not wrong). */
export function wrongAnswers(answers: readonly PadAnswer[]): PadAnswer[] {
  return answers.filter((a) => a.got !== null && a.got !== a.asked)
}

/** What the player answered last time, and whether Play asks again. Kept in the window's storage. */
export interface InputPrefs {
  ask: boolean
  choice: InputChoice | null
  /** The buttons on screen follow the device used last (on unless turned off). */
  live: boolean
}

const PREFS = "linko.input.v1"

export function loadInputPrefs(): InputPrefs {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS) ?? "null") as Partial<InputPrefs> | null
    const choice = saved?.choice === "pad" || saved?.choice === "keys" ? saved.choice : null
    return { ask: saved?.ask !== false || choice === null, choice, live: saved?.live !== false }
  } catch {
    return { ask: true, choice: null, live: true }
  }
}

export function saveInputPrefs(prefs: InputPrefs) {
  try {
    localStorage.setItem(PREFS, JSON.stringify(prefs))
  } catch {
    // The question is asked again next time.
  }
}
