/** Claude plan usage as progress bars, shown while a Claude Agent model is selected. */
import { usePlugin } from "@opencode/plugin/tui"
import { execFile } from "node:child_process"
import { tmpdir } from "node:os"
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from "solid-js"

const PROVIDER = "claude-agent"
const REFRESH_MS = 60_000

type Limit = { name: string; used: number; resets?: string }

/** `claude -p /usage` is answered locally, so asking costs no usage. */
const fetchUsage = () =>
  new Promise<Limit[]>((resolve) => {
    const child = execFile(
      "claude",
      ["-p", "/usage", "--no-session-persistence", "--strict-mcp-config", "--setting-sources", ""],
      { cwd: tmpdir(), timeout: 20_000 },
      (_error, stdout) =>
        resolve(
          [...String(stdout).matchAll(/^Current (.+?): (\d+)% used(?:.*?resets (.+?)(?: \(.*\))?)?$/gm)].map((match) => ({
            name: match[1] === "session" ? "Session" : match[1]!.replace("week (all models)", "Week"),
            used: Number(match[2]),
            resets: match[3]?.replace(" at ", " "),
          })),
        ),
    )
    child.stdin?.end()
  })

export function createUsage() {
  const context = usePlugin()
  const [limits, setLimits] = createSignal<Limit[]>([])
  const active = createMemo(() => context.ui.model.current()?.providerID === PROVIDER)

  let busy = false
  const refresh = async () => {
    if (busy || !active()) return
    busy = true
    const next = await fetchUsage()
    // Keep the last figures if this check failed.
    if (next.length) setLimits(next)
    busy = false
  }
  createEffect(() => active() && void refresh())
  const timer = setInterval(refresh, REFRESH_MS)
  const stops = [
    context.data.on("session.execution.succeeded", () => void refresh()),
    context.data.on("session.execution.failed", () => void refresh()),
  ]
  onCleanup(() => {
    clearInterval(timer)
    for (const stop of stops) stop()
  })

  return { limits, rows: () => (active() && limits().length ? 1 : 0) }
}

export function UsageBar(props: { limits: Limit[] }) {
  const context = usePlugin()
  const [columns, setColumns] = createSignal(context.renderer.width)
  const resize = () => setColumns(context.renderer.width)
  context.renderer.on("resize", resize)
  onCleanup(() => context.renderer.off("resize", resize))

  // Share the line between the limits; drop the reset times when there isn't room.
  const share = () => Math.floor((columns() - 4) / props.limits.length)
  const length = () => Math.max(5, Math.min(30, share() - (share() >= 46 ? 36 : 16)))
  const filled = (used: number) => Math.min(length(), Math.ceil((used / 100) * length()))
  const color = (used: number) =>
    used >= 90
      ? context.theme.text.feedback.error.base
      : used >= 75
        ? context.theme.text.feedback.warning.base
        : context.theme.text.feedback.success.base

  return (
    <box
      position="absolute"
      top={0}
      left={0}
      right={0}
      height={1}
      paddingLeft={2}
      paddingRight={2}
      flexDirection="row"
      gap={4}
      backgroundColor={context.theme.background.raised.base}
    >
      <For each={props.limits}>
        {(limit) => (
          <box flexDirection="row" flexShrink={0} gap={1}>
            <text fg={context.theme.text.base}>{limit.name}</text>
            <box flexDirection="row">
              <text fg={color(limit.used)}>{"━".repeat(filled(limit.used))}</text>
              <text fg={context.theme.text.subdued}>{"─".repeat(length() - filled(limit.used))}</text>
            </box>
            <text fg={color(limit.used)}>{`${limit.used}%`}</text>
            <Show when={share() >= 46 && limit.resets}>
              <text fg={context.theme.text.subdued}>{`resets ${limit.resets}`}</text>
            </Show>
          </box>
        )}
      </For>
    </box>
  )
}
