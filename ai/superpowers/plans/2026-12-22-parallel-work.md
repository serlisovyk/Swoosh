# Parallel Work Docs Plan

**Goal:** Several agents can take tasks at the same time and finish them the same way. Linear:
MY-835.

- `ai/workflow.md`: every step in enough detail to follow without asking, and a part on several
  tasks at once.
- `ai/rules/git.md` and `ai/rules/definition-of-done.md`: taken out of the workflow and completed.
- `ai/prompts/task.md` for one task, `ai/prompts/orchestrator.md` for a batch.
- `ai/skills/merge.md` and `ai/skills/self-review.md`, with thin wrappers in `.claude/skills/`.
- `ai/task-template.md`: the line «Параллельно с…» and the title prefixes the tracker already uses.
- `ai/map.md`, `AGENTS.md`: the new files.

Not here: playbooks for code. They describe a pattern that exists, so they come after the sample
module of MY-830.

**Check:** links and paths resolve; the commands of the merge playbook run on a copy of the
repository, with a branch in a worktree and with a conflict in `pnpm-lock.yaml`; a fresh reader
walks both prompts.
