import { toast } from "sonner"
import { getLocale, t } from "@/i18n"
import { act } from "@/lib/api"
import { withSpec } from "@/lib/compat"
import { cardOf, larpRecommended, recommendedFor, withLarpRecommended, withRecommended } from "@/lib/linko-presets"
import { allProjects, useStore } from "@/lib/store"
import type { LinkoMenuView, LinkoNvView, SystemInfo } from "@/lib/types"

/** Set once the launcher chose the settings for this PC by itself, or found the player's own. */
const DONE = "linko.autoRecommended.v2"
/** Set once the launcher asked Windows to raise NVIDIA's shader heap (whatever the answer). */
const HEAP_ASKED = "linko.nvHeapAsked.v1"

/**
 * Before LinkoArts build starts, what players' logs showed to matter, chosen for this PC:
 *
 * - NVIDIA's shader heap. Every 0x887A0005 (device lost) in the logs of 7-8 Dec 2026 ran with
 *   the driver's default 512 MiB, on an RTX 3090 with 24 GB as on 8 GB cards: the launcher asks
 *   Windows once to raise it (1024 MiB up to 10 GB of video memory, 2048 above), as larp's own
 *   troubleshooting says. The player answers Windows' prompt; a No is not asked again.
 * - The Mode tab's recommendation for the card, its memory and the RAM (8 GB cards: textures
 *   down and DLSS performance; the logs show an 8 GB card at 2 fps with its memory full), put in
 *   once, and only while the player has chosen nothing of their own in F10, on the Mode tab's
 *   list or in Launch options.
 *
 * Never throws: a failure here does not stop the start.
 */
export async function recommendOnFirstPlay(repo: string): Promise<void> {
  try {
    const snap = useStore.getState().snap
    if (!snap) return
    const project = allProjects(snap).find((p) => p.repo === repo)
    if (!project || project.kind !== "release") return
    const system = withSpec(snap.system, snap.settings)
    await raiseShaderHeap(system)
    if (localStorage.getItem(DONE)) return
    const language = getLocale().startsWith("ru") ? "ru" : "en"
    const menu = await act<LinkoMenuView>({ type: "linko_menu", language })
    // The build's list is still being read: which kind of build it is is not known yet.
    if (menu.state === "loading") return
    const own = Object.values(menu.values ?? {}).some((v) => v.from === "f1" || v.from === "options")
    if (own) {
      localStorage.setItem(DONE, "the player's own")
      return
    }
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

/** NVIDIA's shader heap at the driver's default on an NVIDIA card: Windows is asked once to raise it. */
async function raiseShaderHeap(system: SystemInfo | null) {
  if (localStorage.getItem(HEAP_ASKED)) return
  const card = cardOf(system)
  if (!card?.nvidia) return
  let view = await act<LinkoNvView>({ type: "linko_nv_status", again: false })
  for (let i = 0; i < 20 && view.state === "busy"; i++) {
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    view = await act<LinkoNvView>({ type: "linko_nv_status", again: false })
  }
  if (view.state !== "ready") return
  if (view.mb != null && view.mb > 512) {
    localStorage.setItem(HEAP_ASKED, "already raised")
    return
  }
  const mb = card.vram_gb != null && card.vram_gb >= 11.5 ? 2048 : 1024
  localStorage.setItem(HEAP_ASKED, String(mb))
  toast(t("linko.own.heapAsk", { mb: String(mb) }), { duration: 15000 })
  await act({ type: "set_linko_nv_heap", mb })
  // The driver reads the heap when the game starts: wait for the player's answer to Windows first.
  for (let i = 0; i < 180; i++) {
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    const now = await act<LinkoNvView>({ type: "linko_nv_status", again: false })
    if (now.state !== "busy") break
  }
}
