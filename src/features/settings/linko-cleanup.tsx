import { useCallback, useEffect, useState } from "react"
import { AlertTriangle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Group, Row } from "@/components/ui/group"
import { Spinner } from "@/components/ui/spinner"
import { formatBytes, useT } from "@/i18n"
import { run, useStore } from "@/lib/store"
import type { CleanupPart, CleanupView } from "@/lib/types"
import { cn } from "@/lib/utils"

/** What clearing each part costs the next start, mildest first. */
const COST: Record<CleanupPart, "none" | "seconds" | "slower" | "long" | "longest"> = {
  old: "none",
  logs: "none",
  images: "seconds",
  dstorage: "slower",
  shaders: "long",
  pipelines: "longest",
  all: "longest",
}

const COST_TONE = {
  none: "bg-ok/14 text-ok",
  seconds: "bg-ok/14 text-ok",
  slower: "bg-warn/14 text-warn",
  long: "bg-bad/14 text-bad",
  longest: "bg-bad/14 text-bad",
} as const

/** Settings: Clearing. Each part of the build's cache with its size, what it is, and what the
 *  next start costs once it is cleared; a second step asks before anything is deleted. */
export function LinkoCleanup() {
  const t = useT()
  const gameRunning = useStore((s) => s.snap!.job.running)
  const [view, setView] = useState<CleanupView | null>(null)
  const [asking, setAsking] = useState<CleanupPart | null>(null)
  const load = useCallback(async () => {
    const next = await run<CleanupView>({ type: "cleanup" })
    if (next) setView(next)
  }, [])
  useEffect(() => {
    void load()
  }, [load])
  // Sizes are measured and parts cleared in the background: ask again until both are done.
  const working = !view || view.measuring || view.clearing !== null
  useEffect(() => {
    if (!working) return
    const timer = window.setInterval(() => void load(), 1500)
    return () => window.clearInterval(timer)
  }, [working, load])

  const clear = async (part: CleanupPart) => {
    setAsking(null)
    const next = await run<CleanupView>({ type: "clear_part", part })
    if (next) setView(next)
  }

  return (
    <Group title={t("settings.cleanup.title")} description={t("settings.cleanup.description")}>
      {view && (
        <div className="px-4 pt-3 text-caption text-fg-3">
          {t("settings.cleanup.folder", { path: "" })}
          <span className="font-mono break-all" data-selectable>{view.cache_dir}</span>
        </div>
      )}
      {(view?.parts ?? []).map(({ id, size }) => {
        const cost = COST[id]
        const name = t(`settings.cleanup.parts.${id}.name`)
        const clearing = view?.clearing === id
        const empty = size === 0
        return (
          <div key={id}>
            <Row
              label={
                <span className="flex flex-wrap items-center gap-2">
                  {name}
                  <span className={cn("rounded-full px-2 py-0.5 text-caption", COST_TONE[cost])}>{t(`settings.cleanup.cost.${cost}`)}</span>
                </span>
              }
              hint={
                <>
                  {t(`settings.cleanup.parts.${id}.what`)}
                  <br />
                  <span className="text-fg-2">{t(`settings.cleanup.parts.${id}.after`)}</span>
                  {view?.done === id && <span className="mt-1 block text-ok">{t("settings.cleanup.done")}</span>}
                  {view?.error?.part === id && <span className="mt-1 block whitespace-pre-wrap break-all text-bad" data-selectable>{view.error.text}</span>}
                </>
              }
            >
              <span className="min-w-16 text-right text-secondary tabular-nums text-fg-2">
                {size === null ? t("settings.cleanup.measuring") : empty ? t("settings.cleanup.nothing") : formatBytes(size)}
              </span>
              <Button
                size="sm"
                variant={cost === "long" || cost === "longest" ? "danger" : "secondary"}
                disabled={gameRunning || view?.clearing != null || empty || asking === id}
                title={gameRunning ? t("settings.cleanup.closeGame") : undefined}
                onClick={() => setAsking(id)}
              >
                {clearing ? <Spinner /> : <Trash2 />} {clearing ? t("settings.cleanup.clearing") : t("settings.cleanup.clear")}
              </Button>
            </Row>
            {asking === id && (
              <div className="mx-4 mb-3 rounded-lg border border-bad/30 bg-bad/8 p-3">
                <div className="flex items-start gap-2 text-body text-fg">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-bad" />
                  <div>
                    <div className="font-medium">{t("settings.cleanup.ask", { name })}</div>
                    <div className="mt-1 text-secondary text-fg-2">{t(`settings.cleanup.parts.${id}.after`)}</div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setAsking(null)}>
                    {t("common.cancel")}
                  </Button>
                  <Button size="sm" variant={cost === "long" || cost === "longest" ? "danger-solid" : "primary"} disabled={gameRunning} onClick={() => void clear(id)}>
                    {t("settings.cleanup.confirm")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )
      })}
      {gameRunning && <div className="px-4 pb-3 text-secondary text-fg-3">{t("settings.cleanup.closeGame")}</div>}
    </Group>
  )
}
