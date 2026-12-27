import { Plugin } from "@opencode/plugin"

// The server lists this plugin, which makes the terminal interface load tui.tsx beside it.
export default Plugin.define({ id: "local.last-prompt", setup() {} })
