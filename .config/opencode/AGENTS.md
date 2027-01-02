# Working rules

## Working style
- For small, clear tasks, just do them. Plan first only when the change spans several files or the approach is unclear.
- Make reasonable assumptions and state them. Ask only when a wrong guess would be costly to undo.
- Read what you need to make the change correctly, then stop exploring.
- Limit command output to what you need, and don't re-read files that haven't changed.

## Code
- Match the surrounding code's style, naming and patterns.
- Keep the diff to what was asked. Mention unrelated problems instead of fixing them.
- Check for an existing helper or dependency before adding a new one.

## Testing
- Run the narrowest check that would fail if the change were wrong. Run the full suite only for broad changes.
- Test the case that could fail. For example, to test "jump to a tab", start from a different tab.
- An exit code of 0 is not proof. Check that the intended result actually happened.
- Say plainly what was not tested, and why.

## Fixing problems
- If something hangs or fails, find the cause before changing code. Don't build a fix on a guess.
- Never hide or ignore errors, skip tests or weaken types to get past a problem.
- Don't remove or narrow existing behavior without saying so.

## Ask first
- Installing software, or adding or upgrading dependencies.
- Deleting or overwriting files you didn't create, or uncommitted work.
- Rewriting git history, pushing or deploying.
- Changing public APIs, database schemas or CI config, unless that is the task.

## "PC" terminology
- When Scott says "PC", he means the remote Windows machine reachable via SSH, not the local Mac.
- Connect with: `ssh -i ~/.ssh/cuepad_windows Scott@scott-pc.local` (hostname SCOTT-PC).
- The remote shell is PowerShell, not cmd/bash — use PowerShell syntax.
- Python on that machine is managed by pyenv-win (e.g. 3.11.9 at `C:\Users\Scott\.pyenv\pyenv-win\versions\`).

## OpenCode plugins
- Use `@opencode/plugin` (`@opencode/plugin/tui` for terminal UI). Ignore `@opencode-ai/plugin`; it is the old package.
- Docs: https://opencode.ai/docs/build/plugins (terminal UI: https://opencode.ai/docs/build/plugins/cli).
