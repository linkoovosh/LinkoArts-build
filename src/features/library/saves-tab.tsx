import { Download, FolderOpen, Star, Trash2, Upload } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Group, Row } from "@/components/ui/group"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/i18n"
import { pickFile, saveFile } from "@/lib/api"
import { run, useStore } from "@/lib/store"
import type { Project, SaveOption, SavesList } from "@/lib/types"

type Entry = SaveOption & { group: "checkpoint" | "earlier" | "other"; folder: string }

/**
 * The Saves tab: the save the next Play continues from, with its export, and the checkpoints
 * and earlier saves, with import. The same saves the Play dialog offers; nothing here starts
 * the game, and nothing is overwritten: a delete moves the folder to deleted-saves.
 */
export function SavesTab({ project: p }: { project: Project }) {
  const t = useT()
  const busy = useStore((s) => s.snap!.job.running || s.snap!.active_builds > 0)
  const folder = useStore((s) => s.snap!.settings.saves_dir)
  const [list, setList] = useState<SavesList | null>(null)
  const [naming, setNaming] = useState<string | null>(null)
  // The entry waiting for its second click on Delete.
  const [armed, setArmed] = useState<string | null>(null)
  const load = useCallback(async () => {
    const next = await run<SavesList>({ type: "saves_list", repo: p.repo })
    if (next) setList(next)
  }, [p.repo])
  useEffect(() => {
    void load()
  }, [load, busy])

  const current = list?.this_build.find((o) => o.kind === "continue")?.source ?? null
  const entries: Entry[] = list
    ? [
        ...list.favorites.map((o) => ({ ...o, group: "checkpoint" as const })),
        ...list.this_build.filter((o) => o.kind === "copy").map((o) => ({ ...o, group: "earlier" as const })),
        ...list.other_builds.map((o) => ({ ...o, group: "other" as const })),
      ].flatMap((o) => {
        const where = o.path ?? o.source
        return where ? [{ ...o, folder: where }] : []
      })
    : []
  const kind = { checkpoint: t("linko.saves.list.checkpointKind"), earlier: t("linko.saves.list.earlierKind"), other: t("linko.saves.list.otherKind") }

  const exportSave = async (source: string) => {
    // i18n-ignore: the suggested file name stays as it is
    const path = await saveFile(t("dialogs.saves.exportTitle"), "LinkoArts Save.zip", [{ name: t("dialogs.saves.exportType"), extensions: ["zip"] }])
    if (path) void run({ type: "export_save", source, path }, t("dialogs.saves.exported"))
  }
  const importZip = async () => {
    const path = await pickFile(t("dialogs.saves.importZip"), [{ name: t("dialogs.saves.importType"), extensions: ["zip"] }])
    if (!path) return
    const name = await run<string>({ type: "import_save_zip", path })
    if (name) {
      toast.success(t("linko.saves.import.imported", { name }))
      void load()
    }
  }
  const makeCheckpoint = async () => {
    if (!current || !naming?.trim()) return
    const done = await run({ type: "checkpoint", name: naming, source: current }, t("linko.saves.current.checkpointMade"))
    if (done !== undefined) {
      setNaming(null)
      void load()
    }
  }
  const use = async (entry: Entry) => {
    const done = await run({ type: "use_save", repo: p.repo, path: entry.folder }, t("linko.saves.list.used", { name: entry.title }))
    if (done !== undefined) void load()
  }
  const remove = async (entry: Entry) => {
    if (armed !== entry.folder) {
      setArmed(entry.folder)
      return
    }
    setArmed(null)
    await run({ type: "delete_save", path: entry.folder }, t("dialogs.saves.deleted"))
    void load()
  }

  return (
    <div className="max-w-[760px] space-y-8">
      <Group title={t("linko.saves.current.title")} description={t("linko.saves.current.description")}>
        <Row
          label={!list ? t("dialogs.saves.looking") : current ? t("linko.saves.current.have") : t("linko.saves.current.none")}
          hint={<span className="font-mono break-all" data-selectable>{folder}</span>}
        >
          {!list && <Spinner />}
          <Button size="sm" variant="ghost" onClick={() => void run({ type: "open", what: "saves" })} aria-label={t("linko.saves.folder")}>
            <FolderOpen />
          </Button>
          <Button size="sm" variant="primary" disabled={!current} onClick={() => current && void exportSave(current)}>
            <Upload /> {t("linko.saves.current.export")}
          </Button>
        </Row>
        {naming == null ? (
          <Row label={t("linko.saves.current.checkpoint")} hint={t("linko.saves.current.checkpointHint")}>
            <Button size="sm" disabled={!current} onClick={() => setNaming("")}>
              <Star /> {t("linko.saves.current.checkpointButton")}
            </Button>
          </Row>
        ) : (
          <Row stacked label={t("dialogs.saves.checkpointName")} hint={t("dialogs.saves.checkpointRule")}>
            <Input
              autoFocus
              value={naming}
              onChange={(e) => setNaming(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void makeCheckpoint()}
              placeholder={t("dialogs.saves.checkpointExample")}
              aria-label={t("dialogs.saves.checkpointName")}
            />
            <Button size="sm" variant="primary" disabled={!naming.trim()} onClick={() => void makeCheckpoint()}>{t("common.save")}</Button>
            <Button size="sm" variant="ghost" onClick={() => setNaming(null)}>{t("common.cancel")}</Button>
          </Row>
        )}
        <Row label={t("linko.saves.import.title")} hint={t("linko.saves.import.hint")}>
          <Button size="sm" variant="primary" onClick={() => void importZip()}>
            <Download /> {t("linko.saves.import.button")}
          </Button>
        </Row>
      </Group>

      <Group title={t("linko.saves.list.title")} description={t("linko.saves.list.useHint")}>
        {list && entries.length === 0 && <p className="px-4 py-6 text-center text-secondary text-fg-3">{t("linko.saves.list.empty")}</p>}
        {entries.map((entry) => (
          <Row key={entry.folder} label={entry.title} hint={kind[entry.group]}>
            <Button size="sm" disabled={busy} onClick={() => void use(entry)}>{t("linko.saves.list.use")}</Button>
            <Button size="sm" variant="ghost" onClick={() => void exportSave(entry.folder)} aria-label={t("common.export")}>
              <Upload />
            </Button>
            <Button size="sm" variant="ghost" className="text-bad hover:text-bad" disabled={busy} onClick={() => void remove(entry)} aria-label={t("common.delete")}>
              {armed === entry.folder ? t("common.confirm") : <Trash2 />}
            </Button>
          </Row>
        ))}
      </Group>
    </div>
  )
}
