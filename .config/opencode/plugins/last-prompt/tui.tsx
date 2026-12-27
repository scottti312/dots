/**
 * The top of the window: Claude usage (usage.tsx), then the prompt you are reading under, which is the latest one at
 * the bottom and earlier ones as you scroll up. Both live here so only one thing pushes the chat down.
 */
import { Plugin, usePlugin } from "@opencode/plugin/tui"
import { createEffect, createMemo, createSignal, on, onCleanup, Show } from "solid-js"
import { createUsage, UsageBar } from "./usage"

// The bar always takes this many lines, so the chat doesn't jump when the prompt changes.
const LINES = 2
const POLL_MS = 60

const isPrompt = (message: any) => message?.type === "user" && !!message.text?.trim()

/** The message a transcript row belongs to. Only the first row of a message uses its plain ID. */
const messageID = (row: any): string | undefined =>
  row.id?.startsWith("session-part:") ? row.id.split(":")[1] : row.id?.startsWith("msg_") ? row.id : undefined

function findTranscript(root: any) {
  const queue = [root]
  for (const node of queue) {
    if (node.verticalScrollBar && node.content?.getChildren().some(messageID)) return node
    queue.push(...node.getChildren())
  }
}

function TopBars() {
  const context = usePlugin()
  const usage = createUsage()
  const [host, setHost] = createSignal<any>()
  // The message at the top of the screen, or undefined when at the bottom of the chat.
  const [topID, setTopID] = createSignal<string>()
  // Prompts too old to be loaded in the transcript yet, newest first.
  const [older, setOlder] = createSignal<any[]>([])

  const sessionID = createMemo(() => {
    const route = context.ui.router.current()
    return route.type === "session" ? route.sessionID : undefined
  })

  const found = createMemo(() => {
    const id = sessionID()
    if (!id) return
    const messages: any[] = context.data.session.message.list(id) ?? []
    const top = topID()
    const index = top ? messages.findIndex((message) => message.id === top) : -1
    const end = index < 0 ? messages.length - 1 : index
    for (let i = end; i >= 0; i--) if (isPrompt(messages[i])) return messages[i]
    const created = messages[end]?.time?.created
    return created && older().find((message) => message.time.created <= created)
  })
  const prompt = createMemo<string>((previous) => {
    if (!sessionID()) return ""
    return found()?.text.trim().replace(/\s+/g, " ") ?? previous
  }, "")

  // A long turn can fill the loaded transcript without its prompt, so look that up once per session.
  let fetched: string | undefined
  createEffect(() => {
    const id = sessionID()
    if (!id || found() || fetched === id || !context.data.session.message.list(id)?.length) return
    fetched = id
    context.client.message
      .list({ sessionID: id, type: "user", order: "desc", limit: 200 } as any)
      .then((result: any) => sessionID() === id && setOlder(result.data.filter(isPrompt)))
      .catch(() => {})
  })
  createEffect(
    on(sessionID, () => {
      setTopID(undefined)
      setOlder([])
      fetched = undefined
    }),
  )

  let transcript: any
  const timer = setInterval(() => {
    const root = host()
    if (!root || root.isDestroyed || !sessionID()) return
    if (!transcript || transcript.isDestroyed) transcript = findTranscript(root)
    if (!transcript) return
    const { scrollTop, scrollHeight, viewport, content } = transcript
    if (scrollTop >= scrollHeight - viewport.height - 1) return void setTopID(undefined)
    let current: string | undefined
    for (const row of content.getChildren()) {
      const id = messageID(row)
      // One line of slack for the blank line above each row.
      if (current && row.y - content.y > scrollTop + 1) break
      if (id) current = id
    }
    setTopID(current)
  }, POLL_MS)

  // The bars float over the top, so push the conversation down by their height.
  createEffect(() => {
    const box = host()
    if (box) box.paddingTop = usage.rows() + (prompt() ? LINES : 0)
  })
  onCleanup(() => {
    clearInterval(timer)
    const box = host()
    if (box && !box.isDestroyed) box.paddingTop = 0
  })

  return (
    <>
    <box ref={(anchor: any) => queueMicrotask(() => setHost(anchor.parent))} position="absolute" width={0} height={0} />
    <Show when={usage.rows()}>
      <UsageBar limits={usage.limits()} />
    </Show>
    <Show when={prompt()}>
      <box
        position="absolute"
        top={usage.rows()}
        left={0}
        right={0}
        height={LINES}
        paddingLeft={2}
        paddingRight={2}
        flexDirection="row"
        backgroundColor={context.theme.background.raised.base}
      >
        <text flexShrink={0} fg={context.theme.text.subdued}>{"› "}</text>
        <text flexGrow={1} flexShrink={1} maxHeight={LINES} wrapMode="word" fg={context.theme.text.base}>
          {prompt()}
        </text>
      </box>
    </Show>
    </>
  )
}

export default Plugin.define({
  id: "local.last-prompt",
  setup(context) {
    return context.ui.slot({ append: "app", render: () => <TopBars /> })
  },
})
