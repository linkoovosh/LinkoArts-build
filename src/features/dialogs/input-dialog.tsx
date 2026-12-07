import { Check, Gamepad2, Keyboard, RotateCcw, SkipForward, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { t as translate, useT } from "@/i18n"
import { act } from "@/lib/api"
import {
  atRest,
  type InputChoice,
  inputPlan,
  loadInputPrefs,
  PAD_STEPS,
  type PadAnswer,
  type PadReading,
  type PadStepId,
  type PadStyle,
  padStyle,
  reading,
  saveInputPrefs,
  stepOf,
  wrongAnswers,
} from "@/lib/pad-check"
import { cn } from "@/lib/utils"
import { KeyProfilePick } from "@/features/settings/linko-profile"

/** A pad the window sees: its name, whether its layout is the standard (Xbox) one, and its state. */
export interface SeenPad {
  index: number
  id: string
  standard: boolean
  style: PadStyle
  reading: PadReading
}

/**
 * The pads connected, read 20 times a second. The browser shows a pad only after one of its
 * buttons was pressed while the window was in front, so "none" may mean "not pressed yet".
 */
export function usePads(): SeenPad[] {
  const [pads, setPads] = useState<SeenPad[]>([])
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.getGamepads) return
    const read = () => {
      const seen: SeenPad[] = []
      for (const pad of navigator.getGamepads()) {
        if (!pad || !pad.connected) continue
        seen.push({ index: pad.index, id: pad.id, standard: pad.mapping === "standard", style: padStyle(pad.id), reading: reading(pad) })
      }
      setPads(seen)
    }
    read()
    const timer = window.setInterval(read, 50)
    window.addEventListener("gamepadconnected", read)
    window.addEventListener("gamepaddisconnected", read)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("gamepadconnected", read)
      window.removeEventListener("gamepaddisconnected", read)
    }
  }, [])
  return pads
}

/** A pad's name without the browser's addition ("(STANDARD GAMEPAD Vendor: …)"). */
function padName(id: string) {
  return id.replace(/\s*\(.*\)\s*$/, "").trim() || id
}

/** Writes the answer into the build's F10 menu file; a failure is told and the start goes on. */
export async function applyInput(choice: InputChoice, style: PadStyle | null, live: boolean) {
  try {
    await act({ type: "set_linko_input", ...inputPlan(choice, style, live) })
  } catch (e) {
    toast.error(translate("linko.input.notSaved", { error: String(e) }))
  }
}

/** The first pad a button was last pressed on, else the first one seen. */
function activePad(pads: SeenPad[]): SeenPad | null {
  return pads.find((p) => !atRest(p.reading)) ?? pads[0] ?? null
}

/** The question at Play: gamepad or keyboard; with a gamepad, the offer to check its buttons. */
export function InputDialog({ onClose, onPlay }: { onClose(): void; onPlay(): void }) {
  const t = useT()
  const pads = usePads()
  const pad = activePad(pads)
  const [ask, setAsk] = useState(() => loadInputPrefs().ask)
  const [live, setLive] = useState(() => loadInputPrefs().live)
  const [stage, setStage] = useState<"choose" | "pad" | "check">("choose")
  const [busy, setBusy] = useState(false)

  const answer = async (choice: InputChoice) => {
    setBusy(true)
    await applyInput(choice, pad?.style ?? null, live)
    saveInputPrefs({ ask, choice, live })
    setBusy(false)
    if (choice === "keys") {
      onClose()
      onPlay()
    } else {
      setStage("pad")
    }
  }
  const play = () => {
    onClose()
    onPlay()
  }

  if (stage === "check") {
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()} title={t("linko.input.check.title")} description={t("linko.input.check.description")} footer={<Button variant="primary" onClick={play}>{t("common.play")}</Button>}>
        <PadCheck pads={pads} />
      </Dialog>
    )
  }

  if (stage === "pad") {
    return (
      <Dialog
        open
        onOpenChange={(o) => !o && onClose()}
        title={t("linko.input.pad.title")}
        description={t("linko.input.pad.description")}
        footer={
          <>
            <Button variant="primary" disabled={!pad} onClick={() => setStage("check")}>
              {t("linko.input.pad.check")}
            </Button>
            <Button variant="ghost" onClick={play}>{t("linko.input.pad.playNow")}</Button>
          </>
        }
      >
        <PadStatus pads={pads} />
      </Dialog>
    )
  }

  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={t("linko.input.title")}
      description={t("linko.input.description")}
      footer={<Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>}
    >
      <div className="grid grid-cols-2 gap-3">
        <ChoiceCard icon={<Gamepad2 className="size-7" />} title={t("linko.input.pad.choice")} hint={t("linko.input.pad.choiceHint")} disabled={busy} onClick={() => void answer("pad")} />
        <ChoiceCard icon={<Keyboard className="size-7" />} title={t("linko.input.keys.choice")} hint={t("linko.input.keys.choiceHint")} disabled={busy} onClick={() => void answer("keys")} />
      </div>
      <div className="mt-4">
        <PadStatus pads={pads} />
      </div>
      <div className="mt-4">
        <p className="mb-1.5 text-secondary text-fg-2">{t("linko.input.profile.label")}</p>
        <KeyProfilePick />
      </div>
      <label className="mt-4 flex cursor-pointer items-start gap-3 text-secondary text-fg-2">
        <Switch checked={live} onCheckedChange={setLive} aria-label={t("linko.input.live.label")} className="mt-0.5" />
        <span>
          {t("linko.input.live.label")}
          <span className="block text-caption text-fg-3">{t("linko.input.live.hint")}</span>
        </span>
      </label>
      <label className="mt-3 flex cursor-pointer items-center gap-3 text-secondary text-fg-2">
        <Switch checked={!ask} onCheckedChange={(v) => setAsk(!v)} aria-label={t("linko.input.remember")} />
        {t("linko.input.remember")}
      </label>
    </Dialog>
  )
}

function ChoiceCard({ icon, title, hint, disabled, onClick }: { icon: React.ReactNode; title: string; hint: string; disabled: boolean; onClick(): void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center gap-2 rounded-lg bg-fill-1 px-4 py-5 text-center ring-1 ring-line transition-colors ring-inset hover:bg-fill-2 hover:ring-accent disabled:cursor-wait disabled:opacity-60"
    >
      <span className="text-accent">{icon}</span>
      <span className="text-body font-semibold text-fg">{title}</span>
      <span className="text-caption text-fg-3">{hint}</span>
    </button>
  )
}

/** Which pad the window sees, or how to make it seen; a pad of another layout is warned about. */
export function PadStatus({ pads }: { pads: SeenPad[] }) {
  const t = useT()
  const pad = activePad(pads)
  if (!pad) return <p className="rounded-md bg-fill-1 px-3 py-2 text-secondary text-fg-2">{t("linko.input.padNone")}</p>
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-2 rounded-md bg-fill-1 px-3 py-2 text-secondary text-fg-2">
        <Check className="size-4 shrink-0 text-ok" />
        <span data-selectable>{t("linko.input.padFound", { name: padName(pad.id) })}</span>
      </p>
      {!pad.standard && <p className="rounded-md bg-warn/10 px-3 py-2 text-secondary text-warn">{t("linko.input.padOdd")}</p>}
    </div>
  )
}

/** A step's name on the pad in front: Xbox letters or PlayStation symbols. */
function stepName(id: PadStepId, style: PadStyle) {
  return translate(`linko.input.buttons.${style}.${id}`)
}

/**
 * The button check: each button and stick in turn, the pad's answer kept. A press of another
 * button than the one asked is a sign that a program (Steam Input, the pad's own software)
 * changes the buttons before the game sees them.
 */
export function PadCheck({ pads }: { pads: SeenPad[] }) {
  const t = useT()
  const pad = activePad(pads)
  const style = pad?.style ?? "xbox"
  const [answers, setAnswers] = useState<PadAnswer[]>([])
  // A press counts only after everything was let go: the press that answered one step is not taken for the next.
  const armed = useRef(false)
  const at = answers.length
  const done = at >= PAD_STEPS.length

  useEffect(() => {
    if (!pad || done) return
    if (atRest(pad.reading)) {
      armed.current = true
      return
    }
    if (!armed.current) return
    const got = stepOf(pad.reading)
    if (got === null) return
    armed.current = false
    setAnswers((a) => [...a, { asked: PAD_STEPS[a.length].id, got }])
  }, [pad, done])

  const skip = () => setAnswers((a) => (a.length < PAD_STEPS.length ? [...a, { asked: PAD_STEPS[a.length].id, got: null }] : a))
  const again = () => {
    armed.current = false
    setAnswers([])
  }
  const wrong = wrongAnswers(answers)

  return (
    <div className="space-y-4">
      {!pad ? (
        <PadStatus pads={pads} />
      ) : done ? (
        <div className={cn("rounded-md px-3 py-3 text-body", wrong.length ? "bg-warn/10 text-warn" : "bg-ok/10 text-ok")}>
          {wrong.length ? t("linko.input.check.wrong", { count: wrong.length }) : t("linko.input.check.allRight")}
          {wrong.length > 0 && <p className="mt-1 text-secondary text-fg-2">{t("linko.input.check.wrongHint")}</p>}
        </div>
      ) : (
        <div className="rounded-lg bg-fill-1 px-4 py-5 text-center ring-1 ring-line ring-inset">
          <p className="text-caption text-fg-3">{t("linko.input.check.step", { at: String(at + 1), of: String(PAD_STEPS.length) })}</p>
          <p className="mt-1 font-display text-section font-semibold text-fg">
            {PAD_STEPS[at].kind === "stick" ? t("linko.input.check.move", { stick: stepName(PAD_STEPS[at].id, style) }) : t("linko.input.check.press", { button: stepName(PAD_STEPS[at].id, style) })}
          </p>
        </div>
      )}

      {answers.length > 0 && (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-secondary">
          {answers.map((a) => (
            <li key={a.asked} className="flex items-center gap-2">
              {a.got === null ? <SkipForward className="size-3.5 text-fg-3" /> : a.got === a.asked ? <Check className="size-3.5 text-ok" /> : <X className="size-3.5 text-bad" />}
              <span className={cn(a.got !== null && a.got !== a.asked ? "text-bad" : "text-fg-2")}>
                {a.got === null
                  ? t("linko.input.check.skipped", { button: stepName(a.asked, style) })
                  : a.got === a.asked
                    ? stepName(a.asked, style)
                    : t("linko.input.check.insteadOf", { button: stepName(a.asked, style), got: stepName(a.got, style) })}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        {!done && pad && (
          <Button size="sm" variant="ghost" onClick={skip}>
            <SkipForward className="size-3.5" /> {t("linko.input.check.skip")}
          </Button>
        )}
        {answers.length > 0 && (
          <Button size="sm" variant="ghost" onClick={again}>
            <RotateCcw className="size-3.5" /> {t("linko.input.check.again")}
          </Button>
        )}
      </div>
    </div>
  )
}

/** The gamepad's check alone, from Settings → Controls. */
export function PadCheckDialog({ onClose }: { onClose(): void }) {
  const t = useT()
  const pads = usePads()
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={t("linko.input.check.title")} description={t("linko.input.check.description")} footer={<Button variant="primary" onClick={onClose}>{t("common.done")}</Button>}>
      <PadCheck pads={pads} />
    </Dialog>
  )
}
