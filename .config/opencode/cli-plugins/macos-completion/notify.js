import { execFile } from "node:child_process"
import { existsSync, readFileSync, rmSync, unwatchFile, watchFile } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"

const run = promisify(execFile)

const notifier =
  ["/opt/homebrew/bin/terminal-notifier", "/usr/local/bin/terminal-notifier"].find((path) => existsSync(path)) ??
  "terminal-notifier"

// Pass the title and message as arguments so AppleScript does not need escaping.
const plainNotification = [
  "on run argv",
  "display notification (item 2 of argv) with title (item 1 of argv)",
  "end run",
].join("\n")

const shellQuote = (value) => `'${value.replaceAll("'", "'\"'\"'")}'`

// A click runs outside OpenCode, so it leaves the session ID in this file for the window in that iTerm tab.
const clickFile = (terminalID) => join(tmpdir(), `opencode-notify-click-${terminalID.split(":").at(-1)}`)

/**
 * Sends a notification. Clicking it brings up the iTerm tab `terminalID` and opens `sessionID` there.
 * If terminal-notifier can't send it, sends a plain one instead, then throws the reason clicking won't work.
 */
export async function notifyMacOS(title, message, terminalID, sessionID = "") {
  const args = ["-title", title, "-message", message]
  if (terminalID) {
    args.push("-execute", `printf %s ${shellQuote(sessionID)} > ${shellQuote(clickFile(terminalID))}`)
    // iTerm's own link for showing a tab: https://iterm2.com/documentation-url-scheme.html
    args.push("-open", `iterm2:reveal?sessionid=${terminalID}`)
  }
  try {
    await run(notifier, args)
  } catch (error) {
    await run("/usr/bin/osascript", ["-e", plainNotification, "--", title, message])
    throw new Error(`Sent, but clicking it won't work. terminal-notifier: ${error.stderr?.trim() || error.message}`)
  }
}

/** Calls `open` with the session ID when a notification for the iTerm tab `terminalID` is clicked. Returns a stop function. */
export function onClick(terminalID, open) {
  const file = clickFile(terminalID)
  const check = ({ size }) => {
    if (size === 0) return
    const sessionID = readFileSync(file, "utf8")
    rmSync(file)
    open(sessionID)
  }
  watchFile(file, { interval: 250 }, check)
  return () => unwatchFile(file, check)
}
