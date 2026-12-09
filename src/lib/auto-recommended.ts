import { toast } from "sonner"
import { getLocale, t } from "@/i18n"
import { act } from "@/lib/api"
import { withSpec } from "@/lib/compat"
import { larpRecommended, recommendedFor, withLarpRecommended, withRecommended } from "@/lib/linko-presets"
import { allProjects, useStore } from "@/lib/store"
import type { LinkoMenuView } from "@/lib/types"

/** Set once the launcher chose the settings for this PC by itself, or found a player who played before. */
const DONE = "linko.autoRecommended.v1"

/**
 * At a new player's first Play of LinkoArts build: the Mode tab's recommendation for this PC (its
 * card, video memory and RAM) is put in by itself, and the player is told. Someone who played
 * before keeps what they chose; nothing is done while the PC is not known yet (it is tried again
 * at the next Play). Never throws: a failure here does not stop the start.
 */
export async function recommendOnFirstPlay(repo: string): Promise<void> {
  try {
    if (localStorage.getItem(DONE)) return
    const snap = useStore.getState().snap
    if (!snap) return
    const project = allProjects(snap).find((p) => p.repo === repo)
    if (!project || project.kind !== "release") return
    if (project.activity?.last_run) {
      localStorage.setItem(DONE, "played before")
      return
    }
    const system = withSpec(snap.system, snap.settings)
    const language = getLocale().startsWith("ru") ? "ru" : "en"
    const menu = await act<LinkoMenuView>({ type: "linko_menu", language })
    // The build's list is still being read: which kind of build it is is not known yet.
    if (menu.state === "loading") return
    if (menu.format === "larp-ini") {
      const set = larpRecommended(system)
      if (!set) return
      for (const [key, value] of Object.entries(set)) await act({ type: "set_linko_menu", var: key, value })
      await act({ type: "set_linko_mode", mode: withLarpRecommended(snap.linko.mode, system) })
    } else {
      const recommended = recommendedFor(system)
      if (!recommended) return
      await act({ type: "set_linko_mode", mode: withRecommended(snap.linko.mode, recommended) })
    }
    localStorage.setItem(DONE, "applied")
    toast(t("linko.own.autoRecommended"))
  } catch {
    // The start goes on with what is set.
  }
}
