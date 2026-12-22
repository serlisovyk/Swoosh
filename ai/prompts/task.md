# Prompt: one task

For a session, or an agent of the orchestrator, that takes one task. Replace `{ISSUE}` with the
number.

---

Take task MY-{ISSUE} of the Swoosh repository and bring it to review.

1. Read `AGENTS.md` and `ai/workflow.md`, then the task in the tracker with its relations. If a
   blocker is not `Done`, stop and say so. The section «Решения автора» is final.
2. Follow `ai/workflow.md` from step 2 to step 9. If you were given a worktree, work only inside it.
   Before any edit run `git switch -c my-{ISSUE}-<slug> main` there, unless a branch `my-{ISSUE}-…`
   already exists and you continue it: the worktree may have started from another commit. A new
   branch has nothing in `git log main..HEAD`. Then run `pnpm install`.
3. Stop where the workflow says to stop: an unclear task, «решить в плане», a choice that is the
   author's. Send all questions in one message, each with options and your recommendation. Do not
   guess.
4. Finish with the report of step 9, in Russian, and leave the branch unmerged.

Limits:

- Do not merge, do not push, do not mark the task `Done`.
- Do not touch other branches, other worktrees, the main checkout, or a process you did not start.
- Report a check as passed only if you ran it and read its output. Run a long check to its end
  instead of guessing from the first lines.
- Chat in Russian; code, commits and docs in English.
