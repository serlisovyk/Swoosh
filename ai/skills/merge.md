---
name: merge
description:
  Bring an approved task branch of Swoosh into main locally. Use only after the author explicitly
  approved that branch.
---

# Merge a branch

Only after the author's explicit yes to this branch. One branch at a time.

## 1. Look first

```bash
git worktree list
git log --oneline main..my-<n>-<slug>
```

Run `git worktree list` to see where the branch lives, and `git status --short` both there and in
the main checkout. Uncommitted changes may be the author's: look at them, and put them into the
commits they belong to if the author asked for that. Otherwise ask, also before switching a main
checkout that is not clean: the checks would run on a mixture. Never discard them.

## 2. Rebase

In the checkout that holds the branch (its worktree, or the main one after
`git switch my-<n>-<slug>`):

```bash
git rebase main
```

Conflicts:

- `pnpm-lock.yaml`: never edit it by hand. Resolve `package.json` and `pnpm-workspace.yaml` first,
  then take the file of `main` and let pnpm add what the branch needs. During a rebase `--ours`
  means `main`:

  ```bash
  git checkout --ours pnpm-lock.yaml
  pnpm install
  git add pnpm-lock.yaml <other resolved files>
  git -c core.editor=true rebase --continue
  ```

- Lists in the docs: keep the lines of both sides.
- The catalog: one line per package, a second one is an error. If the versions differ, take the one
  of `main`.
- Code: resolve it only when the meaning is clear; otherwise `git rebase --abort` and hand it to
  whoever wrote the branch.

## 3. Check

If the rebase brought new commits, run `pnpm install --frozen-lockfile` and the checks of
`AGENTS.md` on the branch. A failure stops the merge.

If code was changed after the approval, to resolve a conflict or to pass a check, show the author
that difference and wait for a new yes. The lockfile, the catalog and lists in the docs do not need
one.

## 4. Fast-forward

In the main checkout:

```bash
git switch main
git merge --ff-only my-<n>-<slug>
pnpm install --frozen-lockfile
```

Run the checks once on `main`. With several approved branches, repeat steps 2 to 4 for each of them.

## 5. Clean up

From the main checkout, after stopping the servers of the branch. The worktree of an agent has an
automatic name, so take the path from `git worktree list`:

```bash
git -C <path> status --short --ignored
git -c core.longpaths=true worktree remove <path>
git branch -d my-<n>-<slug>
```

- Removing a worktree deletes ignored files without a warning. If the first command shows an `.env`
  file or anything else that is not generated, ask first.
- If git refuses, look at the reason; do not use `--force` blindly. A worktree still locked by a
  finished agent needs `git worktree unlock <path>`.
- An agent's worktree also leaves an automatic branch, `worktree-…`: delete it with `git branch -d`
  too. If git refuses, the worktree started from an unmerged branch: use `-D` only when
  `git branch --contains worktree-…` lists another branch, so no commit is lost.
- A branch without a worktree needs only the last command.
- `git branch -d` refuses an unmerged task branch. That is a sign that something went wrong, not a
  reason for `-D`.
- Push `main` only when a remote exists and the author agreed to pushing: it is a release. When the
  branch changed `deploy/`, the author runs the playbook before it.
- Move the task to `Done` and comment on it: the commits, what was decided, what was not checked.
