import { ChevronRight, HelpCircle, ListChecks } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useT } from "@/i18n"
import { useStore } from "@/lib/store"

/** The steps from install to play, in order (keys under `linko.guide.steps`). */
const STEPS = ["install", "game", "nvidia", "pagefile", "shaders", "mode", "controls", "play"] as const
/** What to check when something goes wrong, most common first (keys under `linko.guide.fixes`). */
const FIXES = ["pagefile", "code3", "dlssStart", "ram16", "mouse", "slow", "param", "pauses", "update", "nothing"] as const

/**
 * LinkoArts build's Overview: how to start, step by step, and what to check before writing to the
 * author, so that a player finds the common answers here.
 */
export function LinkoGuide() {
  const t = useT()
  const setTab = useStore((s) => s.setTab)
  const setView = useStore((s) => s.setView)
  const open = useStore((s) => s.open)
  return (
    <section className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 font-display text-section font-semibold tracking-[-0.01em] text-fg">
          <ListChecks className="size-5 text-fg-3" />
          {t("linko.guide.title")}
        </h2>
        <p className="mt-1 max-w-[68ch] text-secondary text-fg-3">{t("linko.guide.description")}</p>
      </div>
      <ol className="space-y-3">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-fill-3 text-caption font-semibold text-fg-2">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-body font-medium text-fg">{t(`linko.guide.steps.${step}.title`)}</p>
              <p className="max-w-[68ch] text-secondary text-fg-2" data-selectable>{t(`linko.guide.steps.${step}.text`)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setTab("graphics")}>{t("linko.guide.openMode")}</Button>
        <Button size="sm" variant="ghost" onClick={() => open({ kind: "tutorial" })}>{t("linko.tutorial.again")}</Button>
        <Button size="sm" variant="ghost" onClick={() => setView("settings")}>{t("linko.guide.openSettings")}</Button>
      </div>
      <div>
        <h3 className="flex items-center gap-2 text-body font-semibold text-fg">
          <HelpCircle className="size-4 text-fg-3" />
          {t("linko.guide.fixesTitle")}
        </h3>
        <p className="mt-0.5 max-w-[68ch] text-secondary text-fg-3">{t("linko.guide.fixesDescription")}</p>
        <div className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-fill-1">
          {FIXES.map((fix) => (
            <details key={fix} className="group px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-body text-fg">
                <ChevronRight className="size-4 shrink-0 text-fg-3 transition-transform group-open:rotate-90" />
                {t(`linko.guide.fixes.${fix}.title`)}
              </summary>
              <p className="mt-2 max-w-[68ch] whitespace-pre-line pl-6 text-secondary text-fg-2" data-selectable>
                {t(`linko.guide.fixes.${fix}.text`)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
