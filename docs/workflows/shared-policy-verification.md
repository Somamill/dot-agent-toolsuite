# Verify a dot. policy update across repositories

Check which shared Brand Kit rules changed, adopt the verified revision in a registered consumer, and prove that the app still meets the affected requirements.

## Prerequisites

- Check membership in the Brand Kit registry. Open the consumer's agent instructions, pinned policy, and project context from a clean branch or an isolated worktree.
- Use the consumer's existing requirements runner. If it is missing, inspect the reviewed shared runner and follow the consumer's documented bootstrap path.
- Identify a project check that exercises the affected behavior. A documentation digest proves provenance; an app test or inspection proves adoption.

## Run the workflow

1. In the consumer, run the requirements command. Read the approved policy and the app's local instructions. If the cache is stale, review the approved source before updating. Identify the rules that affect the task and record the approved source revision.
2. Apply the approved update when needed. Review the managed diff and any changes to the app's project context. Keep app-specific adaptations in the consumer.
3. Run the narrowest repo-native check that proves the change. For a UI rule, exercise the affected screen and interaction. For a Store metadata rule, inspect the intended version and locale artifacts. Use the local command or test defined by that repo.
4. Repeat for each affected consumer. Link the kit and consumer changes, note the adoption order when it matters, and record any pending consumers. Release each app on its own schedule.

```sh
# From the registered consumer's repository root.
python3 .agent-tools/run.py requirements
# After reviewing the applicable policy, when the consumer needs to update:
python3 .agent-tools/run.py requirements --update
git status --short -- .agent-tools/requirements .agent-tools/PROJECT_CONTEXT.md
git diff -- .agent-tools/requirements .agent-tools/PROJECT_CONTEXT.md
git diff --cached -- .agent-tools/requirements .agent-tools/PROJECT_CONTEXT.md
python3 .agent-tools/run.py requirements
```

## Pass condition

The consumer's checker accepts the cached requirements, the managed diff matches the approved revision, and the app-specific check passes. Review any new untracked files listed by Git before staging. The toolsuite's own kit sync verifies the public source manifest and can document provenance. Consumer verification still happens in each app.

## If you get stuck

- If the source manifest, digest, or local managed files disagree, inspect the repo's documented sync procedure and preserve existing edits. Use an isolated worktree to resolve conflicts safely. Re-run verification before claiming adoption.
- If a project uses the shared Mac developer tooling but has no dot. membership, apply only its own requirements.
- Report the source revision, the consumer change, the local check result, and any pending adoption. Keep Actions off on Max's repositories.

## References

- [dot. Brand Kit](https://github.com/Somamill/dot-brand-kit)
- [Shared agent development policy](https://github.com/Somamill/dot-brand-kit/blob/main/docs/AGENT_DEVELOPMENT.md)
