# Codex skillset additions

These are global Codex skills and plugin integrations on this Mac. They do not add runtime dependencies to app repositories.

## Engineering workflows

Installed Matt Pocock's maintained Codex plugin, version 1.3.2, from the `mattpocock` marketplace. Its skills cover TDD, code review, debugging, architecture, specifications, tickets, and related engineering/productivity workflows. The upstream Codex setup is:

```sh
codex plugin marketplace add mattpocock/skills
codex plugin add mattpocock-skills@mattpocock
```

The plugin source states that Codex updates it at startup. Source: [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).

## OpenUI Lang

Installed the local `openui` Codex skill in the global skills directory. It routes work to the appropriate OpenUI package for React, Vue, Svelte, Angular, framework-independent generation, LangChain, or A2UI. OpenUI packages remain project dependencies: use the project CLI or package manager when an app actually needs them. The skill links to the current [OpenUI quickstart](https://www.openui.com/docs/agent/getting-started/quickstart) and [source repository](https://github.com/thesysdev/openui) (MIT). No OpenUI package was added globally.

## Playwright browser extension

Configured Microsoft's Playwright MCP server in Codex using the Chrome extension token supplied for this setup. The token stays in the owner-only Codex configuration and must not be copied into project files. The server runs pinned `@playwright/mcp@0.0.86` with `--extension --background`. Chrome is already running at a background-compatible version on this Mac. The extension connection begins with a fresh blank tab unless the owner explicitly selects tabs for the session; this token does not grant access to every open tab. A new Codex session loads the MCP server. Source: [official browser-extension guide](https://playwright.dev/mcp/configuration/browser-extension).

## TradingAgents research workflows

Installed 16 upstream skills from `TauricResearch/TradingAgents/specs/skills/` into `~/.codex/skills/`: company snapshot, DCF valuation, earnings preview and review, filing review, full analysis, macro outlook, market brief, performance comparison, portfolio review, relative valuation, risk assessment, scenario analysis, sector review, technical analysis, and thesis review.

Source: [TauricResearch/TradingAgents](https://github.com/TauricResearch/TradingAgents) (Apache-2.0). These are research workflows, not broker integrations. The repository's hosted CLI separately requires a Tauric API key; no CLI login, API key, market-data subscription, brokerage connection, or order execution was configured. Do not put credentials in a repository or skill file.

To update the copied skills, review the upstream changes and reinstall the 16 paths with Codex's built-in `skill-installer` from the `main` branch. The installed upstream files are copies, so they do not auto-update.

## Scope and verification

The skills load when relevant rather than being pasted into every task. They are available to Codex after the current session refreshes its skill list. Check exact project dependencies and current upstream docs before using package-specific instructions.

## API credential boundaries

- GitHub and App Store Connect CLI credentials already validate through their approved non-graphical wrappers.
- The Google Cloud CLI has no active account. Google Play automation also needs a Cloud project, API enablement, Play Console access, and a protected service-account key; none is available to this setup.
- The TradingAgents CLI is not installed or authenticated. Its README lists Tauric and third-party model API credentials, self-hosted models, and a ChatGPT subscription sign-in as provider options; none is configured for that CLI.
- OpenUI uses the model-provider credentials chosen by each app; it has no universal OpenUI API key.
- Codex itself uses its existing account session; no separate OpenAI API key was added.
