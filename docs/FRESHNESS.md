# Keep skills and projects current

These rules keep agent instructions and app dependencies current without turning every code task into a broad upgrade.

## Skills and shared tools

- Use `skills check --global --json` to find source-managed skill updates. Update through the source-aware CLI and verify the check again afterward.
- Sync vendor-managed skills through their official updater; for Unity use `unity skill sync codex`. Refresh Codex Git marketplaces before reviewing available plugin updates.
- Keep exact global CLI pins in `~/.agents/tool-policy/tools.json`. Check upstream stable versions during a maintenance pass, update the pins, install/upgrade only the configured Homebrew formulae and npm packages through the shared setup script, and verify the relevant version/help commands. Do not run a blanket Homebrew cask upgrade.
- Keep Figma excluded from skill, plugin and app updates unless the owner explicitly asks to restore it.
- Matt Pocock's Codex plugin follows its marketplace startup updates. OpenUI integration guidance is maintained in the global Codex skills directory against OpenUI's docs. TradingAgents skills are copied from the Apache-2.0 repository's `specs/skills/` and must be reviewed/reinstalled when updating; its CLI API key remains user-managed and outside source control.

## Project dependencies

- Discover canonical repository roots; exclude generated artifacts, release/evidence snapshots and linked worktrees from unattended upgrades.
- Read each project's `AGENTS.md` and preserve its pinned engine, packages, lockfiles and checks.
- Apply patch or minor dependency updates only in clean projects where the existing workflow can validate the change. Never overwrite local work, fast-forward branches, or commit/push as part of a freshness pass.
- Leave major upgrades, engine/toolchain changes, failed checks, paid services and projects without a validation route for a focused owner decision.
- Keep full logs local. Summarize versions changed, checks run, skipped projects and blockers without dumping generated logs or source files into agent context.

Recurring freshness checks follow this policy. Task agents should also sync approved requirements and inspect the relevant project's pins at task boundaries; this does not imply continuous monitoring by a background daemon.
