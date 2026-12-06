import { FileUp, Trash2 } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Row } from "@/components/ui/group"
import { formatBytes, useT } from "@/i18n"
import { act, pickFile } from "@/lib/api"
import type { LinkoMfgView } from "@/lib/types"

/**
 * RTX 20 and 30: the MFG Unlocker DLL the player checked and chose. The launcher keeps a copy
 * and hands it to every start of a build on larp (with NVIDIA's Streamline files); it never
 * downloads one itself.
 */
export function LinkoMfgUnlocker() {
  const t = useT()
  const [view, setView] = useState<LinkoMfgView>({})
  const [error, setError] = useState<string | null>(null)
  const load = useCallback(async () => {
    try {
      setView(await act<LinkoMfgView>({ type: "linko_mfg_status" }))
    } catch {
      // Kept as it was.
    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])
  const set = async (path: string | null) => {
    setError(null)
    try {
      setView(await act<LinkoMfgView>({ type: "set_linko_mfg_unlocker", path }))
    } catch (e) {
      setError(String(e))
    }
  }
  const choose = async () => {
    const path = await pickFile(t("settings.mfg.pickTitle"), [{ name: "DLL", extensions: ["dll"] }])
    if (path) await set(path)
  }
  const hint = error ?? (view.file ? t("settings.mfg.kept", { file: view.file, size: formatBytes(view.size ?? 0), sha: view.sha256 ?? "" }) : t("settings.mfg.none"))
  return (
    <Row label={t("settings.mfg.title")} hint={<span data-selectable className="break-all">{t("settings.mfg.hint")} {hint}</span>}>
      <Button size="sm" variant={view.file ? "secondary" : "primary"} onClick={() => void choose()}>
        <FileUp className="size-3.5" />
        {view.file ? t("settings.mfg.replace") : t("settings.mfg.choose")}
      </Button>
      {view.file && (
        <Button size="sm" variant="ghost" onClick={() => void set(null)} aria-label={t("settings.mfg.remove")}>
          <Trash2 className="size-3.5" />
        </Button>
      )}
    </Row>
  )
}
