import { Group, Row } from "@/components/ui/group"
import { Input, Textarea } from "@/components/ui/input"
import { useT } from "@/i18n"
import { useDraft } from "@/lib/hooks"
import { run } from "@/lib/store"
import type { Project } from "@/lib/types"

/**
 * Launch options: the player's own additions to a start. The build's measured settings are set
 * first (the Mode tab chooses among them); what is written here is added last and wins, as the
 * `-More` of the build's own play.ps1 does.
 */
export function LaunchTab({ project: p }: { project: Project }) {
  const t = useT()
  const l = p.launch
  const [args, setArgs] = useDraft(l.args ?? "", (v) => void run({ type: "set_project_args", repo: p.repo, value: v.trim() ? v : null }))
  const [switches, setSwitches] = useDraft(l.switches ?? "", (v) => void run({ type: "set_project_switches", repo: p.repo, value: v.trim() ? v : null }))
  return (
    <div className="max-w-[760px] space-y-8">
      <Group title={t("library.launch.switches")} description={t("library.launch.switchesHint")}>
        <Row stacked label={t("library.launch.projectSwitches")}>
          <Textarea
            value={switches}
            onChange={(e) => setSwitches(e.target.value)}
            // i18n-ignore: an environment variable, as it is written
            placeholder="VICTORY_NAME=value"
            className="font-mono text-secondary"
            rows={4}
            aria-label={t("library.launch.switchesLabel")}
          />
        </Row>
      </Group>
      <Group title={t("library.launch.args")} description={t("library.launch.argsHint")}>
        <Row stacked label={t("library.launch.projectArgs")}>
          <Input
            value={args}
            onChange={(e) => setArgs(e.target.value)}
            // i18n-ignore: an example command line
            placeholder="-- -title-argument"
            className="font-mono text-secondary"
            aria-label={t("library.launch.argsLabel")}
          />
        </Row>
      </Group>
    </div>
  )
}
