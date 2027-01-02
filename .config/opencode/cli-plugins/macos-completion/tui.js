import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import { Plugin } from "@opencode/plugin/tui"
import { notifyMacOS, onClick } from "./notify.js"

// Every open OpenCode window sees the same event; the first to create its file sends the notification.
const claims = join(tmpdir(), "opencode-notify")
function claim(id) {
  const file = join(claims, id)
  try {
    mkdirSync(claims, { recursive: true })
    writeFileSync(file, "", { flag: "wx" })
  } catch (error) {
    return error.code !== "EEXIST"
  }
  setTimeout(() => rmSync(file, { force: true }), 60_000).unref()
  return true
}

export default Plugin.define({
  id: "local.macos-completion",
  setup(context) {
    const terminalID = process.env.ITERM_SESSION_ID ?? ""
    const currentSessionID = () => {
      const route = context.ui.router.current()
      return route?.type === "session" ? route.sessionID : undefined
    }
    // Terminal-window focus, tracked from the same OpenTUI events the built-in attention host uses.
    // Starts as "unknown", which counts as focused until the terminal reports a change.
    let focusState = "unknown"
    const onFocus = () => {
      focusState = "focused"
    }
    const onBlur = () => {
      focusState = "blurred"
    }
    context.renderer.on("focus", onFocus)
    context.renderer.on("blur", onBlur)

    // Sessions this window was showing when their latest response started.
    const startedHere = new Set([currentSessionID()])

    // Not sent with context.attention: notifications handed to iTerm2 never reached macOS here.
    // notifyMacOS plays no sound.
    const report = async (event, message) => {
      const sessionID = event.data.sessionID
      try {
        // A window may not have loaded a session it never showed, and can't tell a subagent without it.
        if (!context.data.session.get(sessionID)) await context.data.session.sync(sessionID)
        const session = context.data.session.get(sessionID)
        // Subagents finish inside another session's response, so only top-level sessions notify.
        if (session?.parentID) return
        // A click goes to the window that claims the event, so the best one tries first: the one showing the
        // session, then one that was showing it when the response started, then any other.
        const showing = currentSessionID() === sessionID
        if (!showing) await sleep(startedHere.has(sessionID) ? 300 : 600)
        // Don't notify when the user is already looking at the session. Claim the event anyway, or another
        // window would send the notification.
        if (showing && focusState !== "blurred") {
          claim(event.id)
          return
        }
        // Another window may show the same session and be focused, so let it claim the event first.
        if (showing) await sleep(150)
        if (!claim(event.id)) return
        await notifyMacOS("OpenCode", session?.title ? `${message}: ${session.title}` : message, terminalID, sessionID)
      } catch (error) {
        console.error(`[macos-completion] ${error.message}`)
      }
    }

    const stopStarted = context.data.on("session.execution.started", ({ data }) => {
      if (currentSessionID() === data.sessionID) startedHere.add(data.sessionID)
      else startedHere.delete(data.sessionID)
    })
    const stopDone = context.data.on("session.execution.succeeded", (event) => report(event, "Response complete"))
    const stopFailed = context.data.on("session.execution.failed", (event) => report(event, "Response failed"))
    const stopClicks = onClick(terminalID, (sessionID) => {
      if (currentSessionID() !== sessionID) context.ui.router.navigate({ type: "session", sessionID })
    })

    const unregister = context.keymap.layer(() => ({
      mode: "global",
      commands: [
        {
          id: "local.macos-completion.test",
          title: "Test macOS notification",
          slash: { name: "notify-test" },
          suggested: true,
          run: async () => {
            try {
              await notifyMacOS("OpenCode", "Notification test", terminalID, currentSessionID())
              context.ui.toast.show({
                title: "Notification test",
                message: "Sent to macOS",
                variant: "success",
              })
            } catch (error) {
              context.ui.toast.show({
                title: "Notification test",
                message: error.message,
                variant: "error",
                duration: 8000,
              })
            }
          },
        },
      ],
      bindings: ["local.macos-completion.test"],
    }))

    return () => {
      stopStarted()
      stopDone()
      stopFailed()
      stopClicks()
      unregister?.()
      context.renderer.off("focus", onFocus)
      context.renderer.off("blur", onBlur)
    }
  },
})
