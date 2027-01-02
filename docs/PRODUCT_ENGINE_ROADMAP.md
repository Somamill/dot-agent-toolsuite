# Agent workflow and evidence roadmap

Planning snapshot: 2027-01-02. This public, static field guide supports agents and developers selecting proven tools. It is not a universal interception service, an app dashboard, a credential manager or a release automation platform. Tool implementation belongs to Mac Development Tools. Read [local coding workflow](LOCAL_CODING_WORKFLOW.md), [learning journal](LEARNING.md), [freshness](FRESHNESS.md), PRODUCT.md and DESIGN.md.

| Priority | Engine | Target result and pass condition |
|---|---|---|
| P0 | Task-oriented tool selector | Map inspect → implement → validate → measure → review to actual official tools. E.g. targeted ripgrep/ast-grep, native git diff/difft, typos/shfmt, tests, Playwright, Hyperfine. Show required host and fallback, prerequisites, limits and tool evidence. One command/example with official source; keyboard and no-JS readability. |
| P0 | Native verification guide | Distinguish Swift/host tests, Apple simulator and physical device, signing/validation and Store receipt; Android JVM vs SDK build vs emulator/device vs signed release; Linux/Windows host and native packaging. Verify hardware/SDK presence, free space and task-owned artifacts. Use one sequential Mac build/sign/upload lane, existing approved keychain route, no prompt bypass. A successful compile is not a device run or upload. |
| P0 | Receipt integrity | Maintain existing allowlisted five-field JSONL schema and canonical IDs/dates/tool IDs/operation/result; reject invalid or extra fields, duplicate/damaged entries and partial writes through reviewed merge logic. Exercise concurrent writers and replay/idempotence in isolated fixtures. A validated receipt means observed process exit only, not correctness or release. No fabricated backfills or raw outputs. |
| P1 | Version/provenance engine | Preserve pinned upstream revisions, hashes, license and observed verification; don't convert upstream claims into verified ratings without actual use. Maintain review dates and drift status at task boundaries. Publish only data/activity.jsonl and data/kit.json through approved learning publisher. Never expose a private checkout, tokens, paths or internal names. |
| P1 | Reproducible evidence guide | Describe preflight host/version, exact target, commit, clean or dirty state, test fixture, command, exit, metric and limitation in local private record; publish only sanitized five-field receipt and reviewed lessons. Use before/after baseline with repeated warm/cold measurements, explicit thresholds and no destructive test commands. |
| P1 | Visual guide and safe handoff | Provide a copyable, concise procedure for each workflow: task, scope, required source docs, implementation, acceptance, known blockers and handoff. Keep editorial design and readable mobile output, no fake metrics. Include a separate step for Hallmark/Impeccable where supported and native UI inspection where necessary. |
| P2 | Maintained catalog / packages | Preserve static dependency-free architecture. Keep generated content tied to canonical source, hash-check packages, source/license metadata and locale scope. Public work instructions remain company-neutral; no tenant claims or personal data. No polling, webhooks, CI enablement or credential expansion. |

## Concrete task routing

- Web: build locally, serve on loopback, run Playwright against known desktop/mobile widths, keyboard and no-JS states; inspect screenshots and console. A screenshot alone is not functional evidence.
- Apple: determine real schemes and destinations; test simulator and device separately, use task-owned derived data, keep external workspace capacity checked; preserve existing signing identity and native prompts. Validate archive and inspect actual upload/processing status only when requested and authorized.
- Android: inspect Gradle/SDK/JDK requirements, execute host tests/lint, assemble separately from signing, use emulator/device for permission/codec/playback/visual checks. Do not claim release from jar compilation.
- Cross-platform: inventory actual targets and declare unsupported ones; shared engine contracts use deterministic fixtures, native UX tests prove each supported platform.
- Design/media: use kit-approved tools when installed and verify actual render; respect licences, original assets and music rights. No fake quality gates.

Pending proposals must be reconciled with main before implementation; do not modify unrelated public content. Review current upstream docs for real tool support, versions and licenses.
