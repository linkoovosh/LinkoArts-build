import { Gamepad2 } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Group, Row } from "@/components/ui/group"
import { Segmented } from "@/components/ui/segmented"
import { Switch } from "@/components/ui/switch"
import { applyInput } from "@/features/dialogs/input-dialog"
import { KeyProfilePick } from "@/features/settings/linko-profile"
import { useT } from "@/i18n"
import { loadInputPrefs, saveInputPrefs } from "@/lib/pad-check"
import { useStore } from "@/lib/store"

type Pick = "ask" | "pad" | "keys"

/**
 * How the player plays LinkoArts build: asked at Play, or their choice without asking (written
 * into the build's F10 menu file at once); and the gamepad's button check.
 */
export function LinkoInput() {
  const t = useT()
  const open = useStore((s) => s.open)
  const [pick, setPick] = useState<Pick>(() => {
    const prefs = loadInputPrefs()
    return prefs.ask || !prefs.choice ? "ask" : prefs.choice
  })
  const [live, setLive] = useState(() => loadInputPrefs().live)
  const choose = (value: Pick) => {
    setPick(value)
    const prefs = loadInputPrefs()
    if (value === "ask") {
      saveInputPrefs({ ...prefs, ask: true })
      return
    }
    saveInputPrefs({ ask: false, choice: value, live: prefs.live })
    // No pad may be seen here yet: the game picks the pad's buttons at its start.
    void applyInput(value, null, prefs.live)
  }
  const switchLive = (on: boolean) => {
    setLive(on)
    const prefs = loadInputPrefs()
    saveInputPrefs({ ...prefs, live: on })
    // Written at once when Play does not ask; otherwise with the next answer.
    if (!prefs.ask && prefs.choice) void applyInput(prefs.choice, null, on)
  }
  return (
    <Group title={t("linko.input.settings.label")} description={t("linko.input.settings.hint")}>
      <Row label={t("linko.input.settings.label")}>
        <Segmented<Pick>
          size="sm"
          label={t("linko.input.settings.label")}
          value={pick}
          onChange={choose}
          options={[
            { value: "ask", label: t("linko.input.settings.ask") },
            { value: "pad", label: t("linko.input.pad.choice") },
            { value: "keys", label: t("linko.input.keys.choice") },
          ]}
        />
      </Row>
      <Row stacked label={t("linko.input.profile.label")}>
        <KeyProfilePick />
      </Row>
      <Row label={t("linko.input.live.label")} hint={t("linko.input.live.hint")}>
        <Switch checked={live} onCheckedChange={switchLive} aria-label={t("linko.input.live.label")} />
      </Row>
      <Row label={t("linko.input.settings.check")} hint={t("linko.input.pad.description")}>
        <Button size="sm" onClick={() => open({ kind: "pad_check" })}>
          <Gamepad2 className="size-3.5" /> {t("linko.input.settings.check")}
        </Button>
      </Row>
    </Group>
  )
}
