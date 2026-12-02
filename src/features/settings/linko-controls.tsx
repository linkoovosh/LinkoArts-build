import { Keyboard, Mouse } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Group, Row } from "@/components/ui/group"
import { Segmented } from "@/components/ui/segmented"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useT } from "@/i18n"
import { KEY_GROUPS, type KeyGroupId, keyName, keyOfEvent, LAYOUTS, type LayoutId, layoutOf, type LinkoControlId, reservedKey } from "@/lib/linko-keys"
import { run, useStore } from "@/lib/store"
import type { LinkoMode } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Mouse speeds offered, in percent of the runner's own. */
const SPEEDS = [50, 75, 100, 125, 150, 200, 250, 300] as const
const ESCAPE = 27

/**
 * LinkoArts build's controls in Settings: ready-made layouts, every action's key (a press in
 * the window chooses it; a key another action had is swapped), and the mouse. All of it is for
 * this build only: the keys are used while its runner is in front, the mouse goes into its start.
 */
export function LinkoControls() {
  const t = useT()
  const keys = useStore((s) => s.snap!.settings.linko_keys)
  const mode = useStore((s) => s.snap!.linko.mode)
  const [capturing, setCapturing] = useState<string | null>(null)
  const [refused, setRefused] = useState<string | null>(null)
  const layout = layoutOf(keys.controls)
  const setMode = (patch: Partial<LinkoMode>) => void run({ type: "set_linko_mode", mode: { ...mode, ...patch } })

  // While an action waits for its key, the next press is the choice; Esc cancels.
  useEffect(() => {
    if (capturing === null) return
    const onKey = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const id = capturing
      setCapturing(null)
      // The button keeps no focus: Space or Enter let go over it would press it again.
      ;(document.activeElement as HTMLElement | null)?.blur()
      if (event.keyCode === ESCAPE && event.code === "Escape") return
      const key = keyOfEvent(event.code, event.keyCode)
      if (reservedKey(key)) {
        setRefused(id)
        return
      }
      setRefused(null)
      void run({ type: "set_linko_key", control: id, key })
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [capturing])

  const keyLabel = (key: number) => {
    const name = keyName(key)
    if ("text" in name) return name.text
    if ("named" in name) return t(`linko.keys.names.${name.named}`)
    return t("linko.keys.names.unknown", { code: String(name.unknown) })
  }
  const layoutText = (id: LayoutId) =>
    ({
      standard: [t("linko.keys.layouts.standard.title"), t("linko.keys.layouts.standard.hint")],
      esdf: [t("linko.keys.layouts.esdf.title"), t("linko.keys.layouts.esdf.hint")],
      arrows: [t("linko.keys.layouts.arrows.title"), t("linko.keys.layouts.arrows.hint")],
      crouch_c: [t("linko.keys.layouts.crouch_c.title"), t("linko.keys.layouts.crouch_c.hint")],
    })[id]
  const groupTitle = (id: KeyGroupId) =>
    ({
      move: t("linko.keys.groups.move"),
      act: t("linko.keys.groups.act"),
      fight: t("linko.keys.groups.fight"),
      menus: t("linko.keys.groups.menus"),
      camera: t("linko.keys.groups.camera"),
    })[id]
  const changed = keys.controls.filter((c) => c.key !== c.default_key)
  const floor = [15, 25, 35].includes(mode.mouse_floor) ? mode.mouse_floor : 25
  const speeds = (SPEEDS as readonly number[]).includes(mode.mouse_sens) ? [...SPEEDS] : [...SPEEDS, mode.mouse_sens].sort((a, b) => a - b)

  return (
    <div className="space-y-6">
      <div className="px-1">
        <h2 className="font-display text-section font-semibold text-fg">{t("linko.keys.title")}</h2>
        <p className="mt-0.5 text-secondary text-fg-3">{t("linko.keys.description", { exe: keys.exe || "LinkoArts-VI.exe" })}</p>
      </div>

      <section className="space-y-2">
        <div className="flex items-end justify-between gap-4 px-1">
          <div>
            <h3 className="text-body font-semibold text-fg">{t("linko.keys.layouts.title")}</h3>
            <p className="mt-0.5 text-secondary text-fg-3">{layout === null ? t("linko.keys.layouts.own") : t("linko.keys.layouts.description")}</p>
          </div>
        </div>
        <div role="radiogroup" aria-label={t("linko.keys.layouts.title")} className="grid gap-2 sm:grid-cols-2">
          {LAYOUTS.map((l) => {
            const [title, hint] = layoutText(l.id)
            const selected = layout === l.id
            return (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setRefused(null)
                  void run({ type: "set_linko_keys", keys: l.keys as Record<string, number> })
                }}
                className={cn(
                  "flex items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors duration-150",
                  selected ? "border-accent/50 bg-accent-soft" : "cursor-pointer border-line bg-fill-1 hover:bg-fill-2",
                )}
              >
                <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", selected ? "border-accent bg-accent" : "border-fg-4")}>
                  {selected && <span className="size-1.5 rounded-full bg-white" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-body font-medium text-fg">{title}</span>
                  <span className="block text-secondary text-fg-3">{hint}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {KEY_GROUPS.map((group) => (
        <Group
          key={group.id}
          title={groupTitle(group.id)}
          action={
            group.id === "move" && changed.length > 0 ? (
              <Button size="sm" variant="ghost" onClick={() => void run({ type: "set_linko_keys", keys: {} })}>
                {t("linko.keys.resetAll")}
              </Button>
            ) : undefined
          }
        >
          {group.controls.map((id: LinkoControlId) => {
            const control = keys.controls.find((c) => c.id === id)
            if (!control) return null
            const moved = control.key !== control.default_key
            const hint = [
              t(`linko.keys.controls.${id}.hint`),
              moved ? t("linko.keys.ownKey", { key: keyLabel(control.default_key) }) : "",
              refused === id ? t("linko.keys.refused") : "",
            ]
              .filter(Boolean)
              .join(" ")
            return (
              <Row key={id} label={t(`linko.keys.controls.${id}.label`)} hint={hint}>
                <span className={cn("min-w-20 text-right font-mono text-secondary", moved ? "text-fg" : "text-fg-2")}>{keyLabel(control.key)}</span>
                <Button size="sm" variant={capturing === id ? "primary" : "ghost"} onClick={() => setCapturing(capturing === id ? null : id)}>
                  <Keyboard /> {capturing === id ? t("linko.keys.press") : t("linko.keys.change")}
                </Button>
                {moved && (
                  <Button size="sm" variant="ghost" onClick={() => void run({ type: "set_linko_key", control: id, key: null })}>
                    {t("linko.keys.reset")}
                  </Button>
                )}
              </Row>
            )
          })}
        </Group>
      ))}

      <Group title={t("linko.keys.mouse.title")} description={t("linko.keys.mouse.description")}>
        <Row label={<span className="flex items-center gap-2"><Mouse className="size-4 text-fg-3" />{t("linko.keys.mouse.speed")}</span>} hint={t("linko.keys.mouse.speedHint")}>
          <Select
            label={t("linko.keys.mouse.speed")}
            value={String(mode.mouse_sens)}
            options={speeds.map((v) => ({ value: String(v), label: v === 100 ? t("linko.keys.mouse.speedOwn") : `${v}%` }))}
            onChange={(value) => setMode({ mouse_sens: Number(value) })}
          />
        </Row>
        <Row label={t("linko.keys.mouse.floor")} hint={t("linko.keys.mouse.floorHint")}>
          <Segmented
            label={t("linko.keys.mouse.floor")}
            value={String(floor) as "15" | "25" | "35"}
            options={[
              { value: "15", label: t("linko.keys.mouse.floorFine") },
              { value: "25", label: t("linko.keys.mouse.floorOwn") },
              { value: "35", label: t("linko.keys.mouse.floorQuick") },
            ] as const}
            onChange={(value) => setMode({ mouse_floor: Number(value) })}
          />
        </Row>
        <Row label={t("linko.keys.mouse.invert")} hint={t("linko.keys.mouse.invertHint")}>
          <Switch checked={mode.mouse_invert_y} onCheckedChange={(mouse_invert_y) => setMode({ mouse_invert_y })} aria-label={t("linko.keys.mouse.invert")} />
        </Row>
        <Row label={t("linko.keys.mouse.buttons")} hint={t("linko.keys.mouse.buttonsHint")} />
      </Group>
    </div>
  )
}
