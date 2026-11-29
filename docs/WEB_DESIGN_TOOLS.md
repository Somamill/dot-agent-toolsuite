# Browser checks, site discovery and design exploration

| Task | Tool | First check |
| --- | --- | --- |
| Quick background web interaction | Agent Browser | `agent-browser doctor`, then assert a real page result in a named session |
| Public website SEO or AI search discovery | Claude SEO | `claude-seo doctor`, then verify a sitemap or page result |
| Exploring UI concepts | Google Stitch skills | Check `codex mcp get stitch` and verify an authorized Stitch operation before relying on the cloud service |

## Setup

- Install Agent Browser with `brew install agent-browser` followed by
  `agent-browser install`. Use `agent-browser skills get core` for the CLI-matched
  instructions. Close named sessions after the check.
- Use a reviewed [Claude SEO revision](https://github.com/AgriciDaniel/claude-seo).
  Install the relevant Codex skills and run upstream `scripts/claude-seo setup`
  from that checkout. If an imported skill refers to `CLAUDE_PLUGIN_ROOT`, use
  the actual upstream checkout path or an installed `claude-seo` launcher.
  Start with public pages or local fixtures. Use first-party search reports for
  index status.
- Install the [Stitch marketplace plugins](https://github.com/google-labs-code/stitch-skills)
  in Codex. Follow [Stitch's MCP setup](https://stitch.withgoogle.com/docs/mcp/setup/)
  for your own Google authorization. The API-key header can read
  `STITCH_API_KEY` from the Codex process environment. Keep credentials out of
  repositories, launch job logs and chat. Start with the app's product design
  profile and use only approved content in external design tools.

## Store submission preflight

Install the two [App Store Compliance Codex skills](https://github.com/mjmirza/app-store-compliance#marketplace) from the upstream plugin. Run the guard on demand from a reviewed upstream checkout:

\`\`\`sh
bash /path/to/app-store-compliance/agent-os/hooks/app-store-compliance-guard.sh /path/to/app
\`\`\`

On the configured Mac, \`app-store-compliance /path/to/app\` runs the same scan. Point it at the directory with the Xcode or Android project. Check the reported platform coverage, then validate applicable findings against current first-party rules and the actual build. The Mac maintenance job checks the pinned upstream revision daily.

## Maintenance

Use stable releases and keep the SEO skill and runtime revisions in step.
Run a small browser or sitemap check after updates. Treat missing cloud
credentials as a setup blocker for Stitch operations. These tools run on
supported developer workstations. Use a workstation browser session or
the project's native tooling for physical-device checks.

GitHub Actions stay off. Deployment and shared policy adoption are separate
from installing or updating these workstation tools.
