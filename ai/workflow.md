# Workflow

The steps of a task, from the tracker to `main`.

1. **Read the task in full**, with what blocks it. If it is ambiguous or contradicts a rule or a
   decision, ask before writing.
2. **Branch** off the latest `main`: `my-<n>-<slug>`, a short English slug. Use a separate worktree
   in `.claude/worktrees/` when another task is in progress at the same time. Move the task to
   `In Progress`.
3. **Plan.** `ai/superpowers/plans/<date>-<slug>.md`: what changes, in which files, how it is
   checked. A small change in one file needs none. New behavior that no spec covers also needs a
   spec in `ai/superpowers/specs/`. Both are committed before the code. Stop for the author's
   approval when the task says «решить в плане» or the plan holds a choice that is the author's.
4. **Build**, test first (`ai/rules/testing.md`), in logical commits. When the plan turns out wrong,
   fix the plan in the same branch.
5. **Update the docs** the change made wrong (`ai/rules/docs.md`).
6. **Check**: the definition of done below, then your own reading of `git diff main...HEAD` line by
   line, then a review by a fresh agent when the change is more than trivial. Fixes go into the
   commits they belong to.
7. **Report** and move the task to `In Review`. Stop here: silence is not approval.
8. **Merge** after an explicit yes, then move the task to `Done`:

   ```bash
   git switch my-<n>-<slug>
   git rebase main
   git switch main
   git merge --ff-only my-<n>-<slug>
   git branch -d my-<n>-<slug>
   ```

   A branch in a worktree is rebased inside it, without the first `git switch`; the rest runs in the
   main checkout, with `git worktree remove .claude/worktrees/<name>` before `git branch -d`.

   The checks run on the result before the task is `Done`. A red `main` is fixed at once.

## Commits

- Conventional Commits in English, without a scope: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`,
  `build:`, `ci:`, `chore:`. The subject says what changed, never `update` or `changes`.
- One commit is one logical step that works on its own. A test is committed together with the code
  it covers.
- An agent ends the message with its `Co-Authored-By:` line.
- A branch is not merged yet, so its history may be rewritten (`git commit --fixup`, then an
  autosquash rebase). `main` is never rewritten.
- A git hook is never skipped with `--no-verify`.

## Definition of done

- The task's «Готово когда» holds, and each point was seen, not assumed.
- The code follows `ai/rules/`. Nothing is left behind: dead code, unused exports, probe files.
- New behavior has a test that fails without it.
- Every check under "Checks" in `AGENTS.md` passes.
- A changed page was used in the browser at desktop width and at 390 px, by mouse and keyboard. A
  changed endpoint was called by hand, with its errors.
- The docs are true again.

## Report

In Russian, in plain words: what was done; the branch; what was checked and how; what the review
found; what was not checked or was left out.
