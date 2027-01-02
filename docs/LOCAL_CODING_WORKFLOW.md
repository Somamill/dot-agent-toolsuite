# Local coding workflow for Codex

Start with the repository instructions, the narrowest relevant source paths, and the project’s existing checks. Keep detailed logs local and show only the results needed to make the next decision.

| Task | Local tool and usage |
| --- | --- |
| Find code by shape | Use ast-grep in a supported language for calls, declarations, or other syntax patterns. Start with targeted ripgrep for exact strings and use an existing index for cross-file relationships. |
| Review source changes | Run `git -c diff.external=difft diff -- <path>` for a focused syntax-aware view. Use the ordinary Git diff to review patch details. |
| Estimate scope | Run `scc <directory>` on a specific source area. Exclude generated files and dependencies. |
| Review spelling and shell scripts | Run `typos <changed-path>` and `shfmt -d <script>` on relevant changes. Apply the repository’s formatting and dictionary settings. |
| Rerun a check while editing | Use `watchexec --watch <path> -- <command>` in a task-owned session. Watch only the relevant paths and stop the watcher when done. |
| Compare execution time | Use Hyperfine with commands that can be repeated safely and under comparable conditions. |
| Run shared checks | Use the project’s existing Just recipes. Review available targets with `just --list`. |
| Inspect YAML and workflows | Use yq for specific YAML fields and actionlint for local workflow linting. |
| Measure actual model usage | Run `ccusage codex daily --offline` for day-level totals or use the session report to compare similar tasks. Keep raw usage reports private. Compare scope and outcomes before drawing conclusions about token savings. |

For a new Mac with Homebrew and Node.js, install the CLI tools as needed:

```sh
brew install ast-grep difftastic hyperfine typos-cli scc shfmt watchexec just yq actionlint
npm install --global ccusage@20.1.3
```

Use short global routing instructions and open task-specific docs when they become relevant. Pair source changes with a concrete check the agent can evaluate. See [OpenAI Codex best practices](https://developers.openai.com/codex/learn/best-practices) and [Anthropic’s context engineering guide](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents).
