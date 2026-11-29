import { AlertTriangle, Check, ExternalLink, Gamepad2, Minus, Settings2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useT } from "@/i18n"
import { openUrl, platformName } from "@/lib/api"
import { useSelected, useStore } from "@/lib/store"
import { useShallow } from "zustand/react/shallow"
import { cn } from "@/lib/utils"
import { Brand } from "./brand"
import { LauncherUpdate } from "@/features/shared/launcher-update"
import { JobCard } from "./job-card"
import { Bone } from "./skeleton"

/**
 * The sidebar of a launcher with one build: the two pages, and what a start needs
 * (the build, the game files, NVIDIA's files) with its state at a glance.
 */
export function Sidebar() {
  const t = useT()
  // macOS draws its traffic lights over the sidebar's top left: they get the top strip, the brand sits below.
  const mac = (useStore((s) => s.snap?.brand.platform) ?? platformName()) === "macos"
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const site = useStore((s) => s.snap?.brand.site)
  const screenshot = useStore((s) => s.screenshot)
  return (
    <aside className="flex w-[264px] shrink-0 flex-col border-r border-line bg-sidebar">
      <div data-tauri-drag-region="deep" className={cn("drag flex shrink-0 items-center px-4", mac ? "h-[78px] items-end pb-3" : "h-12")}>
        <Brand />
      </div>
      <nav className="space-y-1 px-2 pt-1" aria-label={t("shell.nav.label")}>
        <NavItem icon={<Gamepad2 />} label={t("shell.nav.library")} active={view === "library"} onClick={() => setView("library")} />
        <NavItem icon={<Settings2 />} label={t("shell.nav.settings")} active={view === "settings"} onClick={() => setView("settings")} />
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-6 pb-4">
        <Checklist />
      </div>
      <div className="space-y-2 border-t border-line px-2 py-3">
        <LauncherUpdate />
        <JobCard />
        {!screenshot && site && (
          <Button variant="ghost" size="sm" className="w-full justify-start gap-3 px-2" onClick={() => void openUrl(site)}>
            <ExternalLink className="size-4!" /> {t("linko.status.page")}
          </Button>
        )}
      </div>
    </aside>
  )
}

type Level = "good" | "todo" | "warn"

/** What a start needs, each with its state: a row opens the place where it is set. */
function Checklist() {
  const t = useT()
  const setView = useStore((s) => s.setView)
  const setTab = useStore((s) => s.setTab)
  const project = useSelected()
  const state = useStore(
    useShallow((s) =>
      s.snap ? { files: s.snap.files.ok, chosen: s.snap.files.chosen, nvidia: s.snap.linko.nvidia_ready, dlss: s.snap.linko.mode.dlss, installed: s.snap.linko.installed } : null,
    ),
  )
  if (!state || !project) {
    return (
      <div aria-hidden className="space-y-3 px-2">
        <Bone className="h-3 w-24" />
        {[0, 1, 2].map((i) => (
          <Bone key={i} className="h-9 w-full rounded-md" />
        ))}
      </div>
    )
  }
  const toBuild = () => {
    setView("library")
    setTab("overview")
  }
  const toMode = () => {
    setView("library")
    setTab("graphics")
  }
  const rows: { label: string; value: string; level: Level; onClick(): void }[] = [
    {
      label: t("linko.status.build"),
      value: !project.installed
        ? t("linko.status.notInstalled")
        : project.update
          ? t("linko.status.update", { version: project.update })
          : (state.installed ?? t("linko.status.installed")),
      level: !project.installed ? "todo" : project.update ? "warn" : "good",
      onClick: toBuild,
    },
    {
      label: t("linko.status.game"),
      value: state.files ? t("linko.status.gameFound") : state.chosen ? t("linko.status.gameIncomplete") : t("linko.status.gameMissing"),
      level: state.files ? "good" : state.chosen ? "warn" : "todo",
      onClick: () => setView("settings"),
    },
    {
      label: t("linko.status.nvidia"),
      value: state.nvidia ? t("linko.status.nvidiaReady") : state.dlss === "off" ? t("linko.status.nvidiaNotNeeded") : t("linko.status.nvidiaMissing"),
      level: state.nvidia ? "good" : state.dlss === "off" ? "good" : "warn",
      onClick: state.nvidia ? toMode : () => setView("settings"),
    },
  ]
  return (
    <section aria-label={t("linko.status.title")}>
      <h2 className="px-2 pb-1 text-caption font-semibold tracking-[0.01em] text-fg-2">{t("linko.status.title")}</h2>
      <ul role="list" className="space-y-0.5">
        {rows.map((row) => (
          <li key={row.label}>
            <button
              type="button"
              onClick={row.onClick}
              className="group flex h-[46px] w-full cursor-pointer items-center gap-3 rounded-md px-2 text-left transition-colors duration-150 hover:bg-fill-1 active:bg-fill-2"
            >
              <span className="grid size-5 shrink-0 place-items-center">
                {row.level === "good" ? (
                  <Check className="size-4 text-ok" strokeWidth={2.25} />
                ) : row.level === "warn" ? (
                  <AlertTriangle className="size-4 text-warn" />
                ) : (
                  <Minus className="size-4 text-fg-4" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-medium text-fg/90">{row.label}</span>
                <span className={cn("block truncate text-caption", row.level === "warn" ? "text-warn" : "text-fg-3")}>{row.value}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick(): void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-8 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-body font-medium transition-colors duration-150 [&_svg]:size-4",
        active ? "bg-fill-3 text-fg [&_svg]:text-accent-fg" : "text-fg-2 hover:bg-fill-2 hover:text-fg active:bg-fill-3 [&_svg]:text-fg-3",
      )}
    >
      {icon}
      {label}
    </button>
  )
}
