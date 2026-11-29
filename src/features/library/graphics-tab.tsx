import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Group, Row } from "@/components/ui/group"
import { Segmented } from "@/components/ui/segmented"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useT } from "@/i18n"
import { run, useStore } from "@/lib/store"
import type { LinkoMode, Project } from "@/lib/types"

/** The frame caps offered: none, the game's own 30, and 60. */
const CAPS = [0, 30, 60] as const

/**
 * The Mode tab: how LinkoArts build is started. Each control is a switch of the build's own
 * play.ps1, and the launcher sets exactly what that script would (src-tauri/src/launcher/linko.rs).
 */
export function GraphicsTab({ project: _ }: { project: Project }) {
  const t = useT()
  const mode = useStore((s) => s.snap!.linko.mode)
  const ready = useStore((s) => s.snap!.linko.nvidia_ready)
  const nvidia = useStore((s) => s.snap!.settings.nvidia)
  const set = (patch: Partial<LinkoMode>) => void run({ type: "set_linko_mode", mode: { ...mode, ...patch } })
  const dlssOn = ready && mode.dlss !== "off"
  const dlssHint = {
    off: t("linko.mode.dlss.hintOff"),
    quality: t("linko.mode.dlss.hintQuality"),
    balanced: t("linko.mode.dlss.hintBalanced"),
    performance: t("linko.mode.dlss.hintPerformance"),
  }[mode.dlss]
  const framegenHint = !dlssOn
    ? t("linko.mode.framegen.needsDlss")
    : { off: t("linko.mode.framegen.hintOff"), keys: t("linko.mode.framegen.hintKeys"), on: t("linko.mode.framegen.hintOn") }[mode.framegen]
  // A cap set by hand in settings.json is still shown.
  const caps = (CAPS as readonly number[]).includes(mode.fps_cap) ? [...CAPS] : [...CAPS, mode.fps_cap]
  return (
    <div className="max-w-[760px] space-y-8">
      <p className="text-secondary text-fg-3">{t("linko.mode.applies")}</p>
      <Group title={t("linko.mode.dlss.title")} description={t("linko.mode.dlss.description")}>
        {!ready && (
          <div className="flex items-center gap-3 px-4 py-3">
            <AlertTriangle className="size-4 shrink-0 text-warn" />
            <p className="min-w-0 flex-1 text-secondary text-fg-2">
              {nvidia.busy
                ? (nvidia.status ?? t("linko.mode.dlss.fetching", { got: nvidia.got_mb, total: nvidia.total_mb }))
                : (nvidia.status ?? t("linko.mode.dlss.noFiles"))}
            </p>
            <Button size="sm" variant="primary" disabled={nvidia.busy} onClick={() => void run({ type: "get_nvidia_files" })}>
              {t("linko.mode.dlss.getFiles")}
            </Button>
          </div>
        )}
        <Row label={t("linko.mode.dlss.label")} hint={dlssHint}>
          <Segmented
            label={t("linko.mode.dlss.label")}
            value={mode.dlss}
            options={[
              { value: "off", label: t("linko.mode.dlss.off") },
              { value: "quality", label: t("linko.mode.dlss.quality") },
              { value: "balanced", label: t("linko.mode.dlss.balanced") },
              { value: "performance", label: t("linko.mode.dlss.performance") },
            ] as const}
            onChange={(dlss) => set({ dlss })}
          />
        </Row>
        <Row label={t("linko.mode.framegen.label")} hint={framegenHint}>
          <Segmented
            label={t("linko.mode.framegen.label")}
            value={mode.framegen}
            options={[
              { value: "off", label: t("linko.mode.framegen.off") },
              { value: "keys", label: t("linko.mode.framegen.keys") },
              { value: "on", label: t("linko.mode.framegen.on") },
            ] as const}
            onChange={(framegen) => set({ framegen })}
          />
        </Row>
      </Group>
      <Group title={t("linko.mode.speed.title")}>
        <Row label={t("linko.mode.speed.lessShadows")} hint={t("linko.mode.speed.lessShadowsHint")}>
          <Switch checked={mode.less_shadows} onCheckedChange={(less_shadows) => set({ less_shadows })} aria-label={t("linko.mode.speed.lessShadows")} />
        </Row>
        <Row label={t("linko.mode.speed.cap")} hint={t("linko.mode.speed.capHint")}>
          <Select
            label={t("linko.mode.speed.cap")}
            value={String(mode.fps_cap)}
            options={caps.map((fps) => ({ value: String(fps), label: fps === 0 ? t("linko.mode.speed.capNone") : t("linko.mode.speed.capValue", { fps: String(fps) }) }))}
            onChange={(value) => set({ fps_cap: Number(value) })}
          />
        </Row>
        <Row label={t("linko.mode.speed.panel")} hint={t("linko.mode.speed.panelHint")}>
          <Switch checked={mode.panel} onCheckedChange={(panel) => set({ panel })} aria-label={t("linko.mode.speed.panel")} />
        </Row>
      </Group>
      <Group title={t("linko.mode.controls.title")}>
        <Row label={t("linko.mode.controls.startKey")} hint={t("linko.mode.controls.startKeyHint")}>
          <Switch checked={mode.start_key} onCheckedChange={(start_key) => set({ start_key })} aria-label={t("linko.mode.controls.startKey")} />
        </Row>
        <Row label={t("linko.mode.controls.mouse")} hint={t("linko.mode.controls.mouseHint")}>
          <Switch checked={mode.mouse} onCheckedChange={(mouse) => set({ mouse })} aria-label={t("linko.mode.controls.mouse")} />
        </Row>
      </Group>
      <Group title={t("linko.mode.passes.title")} description={t("linko.mode.passes.description")}>
        <Row label={t("linko.mode.passes.skinning")}>
          <Switch checked={mode.skinning} onCheckedChange={(skinning) => set({ skinning })} aria-label={t("linko.mode.passes.skinning")} />
        </Row>
        <Row label={t("linko.mode.passes.rays")}>
          <Switch checked={mode.rays} onCheckedChange={(rays) => set({ rays })} aria-label={t("linko.mode.passes.rays")} />
        </Row>
      </Group>
    </div>
  )
}
