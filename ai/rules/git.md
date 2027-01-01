# Git

## Branches

- One task is one branch, `my-<n>-<slug>`: the task id in lower case and a short English slug. No
  task work on `main`.
- A task that depends on another starts after that one is merged, not from its branch.
- A worktree lives in `.claude/worktrees/`, which git ignores:

  ```bash
  git worktree add .claude/worktrees/my-<n>-<slug> -b my-<n>-<slug> main
  ```

  Then run `pnpm install` inside it. `.env` files are not copied by git: create them from
  `.env.example`.

## Commits

- Conventional Commits in English, without a scope: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`,
  `build:`, `ci:`, `chore:`. The subject says what changed, never `update` or `changes`.
- One commit is one logical step that installs, compiles and passes its tests. A test is committed
  together with the code it covers.
- New behavior, a move or a rename, and the removal of old code are separate commits. If a reader
  has to sort the diff to follow it, split it.
- The plan and the spec come first in their own commit. Docs that the change made wrong go into a
  `docs:` commit after the code.
- Read `git status` and `git diff` before each commit. Nothing unrelated goes in.
- An agent ends the message with an empty line and
  `Co-Authored-By: Claude <model> <noreply@anthropic.com>`, naming the model it runs on.
- A hook is never skipped with `--no-verify`: fix what it reports.

## Fixes

A branch reads as if it had been done right the first time. A fix after a review goes into the
commit that introduced the problem:

```bash
git commit --fixup=<commit>
git -c sequence.editor=: rebase --autosquash main
```

Only a task branch is rewritten, never `main`.

## `main`

- Merges are local: rebase, then fast-forward (`ai/skills/merge.md`). History stays linear; no pull
  requests.
- `main` is never force-pushed. It is pushed to GitHub only when the author agreed to it; CI then
  checks it, and a red run is fixed first.
- A push of `main` is a release: Vercel publishes the storefront and the panel at once, GitHub
  deploys the API after the green checks (`deploy/README.md`).
- A red `main` is fixed before anything else is merged.
