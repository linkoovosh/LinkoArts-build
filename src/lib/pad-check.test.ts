import { describe, expect, it } from "vitest"
import { atRest, inputPlan, PAD_STEPS, padStyle, reading, stepOf, wrongAnswers } from "./pad-check"

const pad = (pressed: number[] = [], axes: number[] = [0, 0, 0, 0]) => ({
  buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i), value: pressed.includes(i) ? 1 : 0 })),
  axes,
})

describe("the answer at Play", () => {
  it("writes the keyboard as keys", () => {
    expect(inputPlan("keys", "playstation")).toEqual({ controls: "mnk", prompts: "keys" })
  })
  it("keeps the keyboard working with a gamepad and shows the pad's buttons", () => {
    expect(inputPlan("pad", "playstation")).toEqual({ controls: "auto", prompts: "playstation" })
    expect(inputPlan("pad", "xbox")).toEqual({ controls: "auto", prompts: "xbox" })
    expect(inputPlan("pad", null)).toEqual({ controls: "auto", prompts: "auto" })
  })
  it("lets the buttons follow the device when asked", () => {
    expect(inputPlan("pad", "playstation", true)).toEqual({ controls: "auto", prompts: "live" })
    expect(inputPlan("keys", null, true)).toEqual({ controls: "mnk", prompts: "live" })
  })
  it("tells PlayStation pads by Sony's vendor id or name", () => {
    expect(padStyle("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)")).toBe("playstation")
    expect(padStyle("Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)")).toBe("playstation")
    expect(padStyle("Xbox 360 Controller (XInput STANDARD GAMEPAD)")).toBe("xbox")
  })
})

describe("the button check", () => {
  it("asks every button of the standard layout once, and both sticks", () => {
    const buttons = PAD_STEPS.flatMap((s) => (s.kind === "button" ? [s.index] : []))
    expect(buttons).toEqual([...Array(16).keys()])
    expect(new Set(PAD_STEPS.map((s) => s.id)).size).toBe(PAD_STEPS.length)
    expect(PAD_STEPS.filter((s) => s.kind === "stick").map((s) => s.id)).toEqual(["left_stick", "right_stick"])
  })
  it("reads a press, a half-pulled trigger and a moved stick", () => {
    expect(stepOf(reading(pad([1])))).toBe("b")
    expect(stepOf(reading({ ...pad(), buttons: pad().buttons.map((b, i) => (i === 7 ? { pressed: false, value: 0.8 } : b)) }))).toBe("rt")
    expect(stepOf(reading(pad([], [0, 0, 0.9, 0])))).toBe("right_stick")
    expect(stepOf(reading(pad([], [0.2, -0.1, 0, 0])))).toBeNull()
  })
  it("waits until everything is let go", () => {
    expect(atRest(reading(pad()))).toBe(true)
    expect(atRest(reading(pad([16])))).toBe(false)
    expect(atRest(reading(pad([], [0, -0.7, 0, 0])))).toBe(false)
  })
  it("counts another button as wrong and a skipped one as not", () => {
    expect(
      wrongAnswers([
        { asked: "a", got: "a" },
        { asked: "b", got: "a" },
        { asked: "x", got: null },
      ]),
    ).toEqual([{ asked: "b", got: "a" }])
  })
})
