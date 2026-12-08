import { describe, expect, it } from "vitest"
import { lineFates, playerSwitch } from "./player-switches"

// The same cases as `the_players_lines_take_the_names_the_log_advises` in launcher/linko.rs.
describe("playerSwitch", () => {
  it("takes the names the log advises as the VICTORY_ switch", () => {
    expect(playerSwitch("VICTORY_D3D12_DRED=1")).toEqual({ name: "VICTORY_D3D12_DRED", value: "1" })
    expect(playerSwitch("LARP_D3D12_DRED=1")).toEqual({ name: "VICTORY_D3D12_DRED", value: "1" })
    expect(playerSwitch("  DARNER_ARCHIVE_CHECK = 0 ")).toEqual({ name: "VICTORY_ARCHIVE_CHECK", value: "0" })
    expect(playerSwitch("--set LARP_TITLE_WATCHDOG=0")).toEqual({ name: "VICTORY_TITLE_WATCHDOG", value: "0" })
    expect(playerSwitch("`--set DARNER_ARCHIVE_CHECK=0`")).toEqual({ name: "VICTORY_ARCHIVE_CHECK", value: "0" })
    expect(playerSwitch("VICTORY_LOD_SCALE=")).toEqual({ name: "VICTORY_LOD_SCALE", value: "" })
  })

  it("leaves out what sets nothing", () => {
    for (const line of ["LARP_=1", "larp_d3d12_dred=1", "PATH=C:\\", "LARP_D3D12_DRED", "", "KLBF_LAUNCHER=1"]) {
      expect(playerSwitch(line)).toBeNull()
    }
  })
})

describe("lineFates", () => {
  it("names the skipped and the renamed lines, not the ones passed as written", () => {
    expect(lineFates("VICTORY_LOD_SCALE=0.5\n\nLARP_D3D12_DRED=1\r\nd3d12 dred on\n")).toEqual([
      { line: "LARP_D3D12_DRED=1", kind: "renamed", name: "VICTORY_D3D12_DRED" },
      { line: "d3d12 dred on", kind: "skipped" },
    ])
    expect(lineFates("VICTORY_LOD_SCALE = 0.5")).toEqual([])
  })
})
