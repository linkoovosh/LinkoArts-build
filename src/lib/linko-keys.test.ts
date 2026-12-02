import { describe, expect, it } from "vitest"
import { KEY_GROUPS, keyName, keyOfEvent, LAYOUTS, layoutOf, reservedKey } from "./linko-keys"
import type { ControllerControl } from "./types"

/** The build's controls and own keys, as controller_keys.rs LINKO_CONTROLS has them. */
const OWN: [string, number][] = [
  ["forward", 0x57], ["back", 0x53], ["left", 0x41], ["right", 0x44], ["sprint", 0xa0], ["jump", 0x20],
  ["stealth", 0xa2], ["cover", 0x51], ["action", 0x45], ["vehicle", 0x46], ["reload", 0x52], ["aim", 0x5a],
  ["fire", 0x58], ["weapon_wheel", 0x09], ["look_back", 0x43], ["map", 0x56], ["pause", 0x1b],
  ["dpad_up", 0x26], ["dpad_down", 0x28], ["dpad_left", 0x25], ["dpad_right", 0x27],
  ["camera_up", 0x49], ["camera_down", 0x4b], ["camera_left", 0x4a], ["camera_right", 0x4c],
]

const controls = (keys: Partial<Record<string, number>> = {}): ControllerControl[] =>
  OWN.map(([id, default_key]) => ({ id, label: id, default_key, key: keys[id] ?? default_key }))

describe("the controls", () => {
  it("every control of the build is in one group", () => {
    const grouped = KEY_GROUPS.flatMap((g) => [...g.controls]).sort()
    expect(grouped).toEqual(OWN.map(([id]) => id).sort())
  })
})

describe("the layouts", () => {
  it("each gives every control a key of its own, none of them refused", () => {
    for (const layout of LAYOUTS) {
      const keys = controls(layout.keys).map((c) => c.key)
      expect(new Set(keys).size, layout.id).toBe(keys.length)
      for (const key of Object.values(layout.keys)) expect(reservedKey(key!), `${layout.id} ${key}`).toBe(false)
    }
  })

  it("are told apart, and keys set one by one are none of them", () => {
    for (const layout of LAYOUTS) expect(layoutOf(controls(layout.keys))).toBe(layout.id)
    expect(layoutOf(controls({ jump: 0x47 }))).toBeNull()
  })
})

describe("a press", () => {
  it("stands for a letter by its place, the number pad apart from the digits", () => {
    expect(keyOfEvent("KeyW", 90)).toBe(0x57)
    expect(keyOfEvent("Digit1", 49)).toBe(0x31)
    expect(keyOfEvent("Numpad8", 104)).toBe(0x68)
    expect(keyOfEvent("ShiftRight", 16)).toBe(0xa1)
    expect(keyOfEvent("ControlLeft", 17)).toBe(0xa2)
    expect(keyOfEvent("F5", 116)).toBe(0x74)
    expect(keyOfEvent("Unidentified", 0x99)).toBe(0x99)
  })

  it("the build's and the system's keys are refused", () => {
    for (const key of [0x70, 0x0d, 0x08, 0xdb, 0xdd, 0xa4, 0x5b, 0x01]) expect(reservedKey(key), String(key)).toBe(true)
    for (const key of [0x20, 0xa0, 0xa1, 0x47, 0x68, 0x1b]) expect(reservedKey(key), String(key)).toBe(false)
  })

  it("keys have names", () => {
    expect(keyName(0x57)).toEqual({ text: "W" })
    expect(keyName(0x68)).toEqual({ text: "Num 8" })
    expect(keyName(0xa1)).toEqual({ named: "rshift" })
    expect(keyName(0x26)).toEqual({ text: "↑" })
    expect(keyName(0x99)).toEqual({ unknown: 0x99 })
  })
})
