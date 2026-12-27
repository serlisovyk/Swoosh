# Workflow

The path of a task from the tracker to `main`. Git: `ai/rules/git.md`. The gate before handing over:
`ai/rules/definition-of-done.md`.

## 1. Read the task

- Read all of it: «Порядок», «Решения автора», the checklists, the relations. A task whose blocker
  is not `Done` is not started.
- Compare it with `ai/decisions/` and the rules of its area. When the task is ambiguous, contradicts
  one of them or is larger than one branch, ask before writing anything.
- Ask in a plain message, with the options and your recommendation, all questions at once. Do not
  ask what the repository already answers.

## 2. Branch

Off the latest `main`, named `my-<n>-<slug>`. In its own worktree when any other task is in
progress. Then move the task to `In Progress`.

## 3. Get oriented

Read `ai/map.md`, the rules of what you touch, the decisions about it and the matching playbook in
`ai/skills/`. Stop when you know where the change goes; do not explore the whole repository. Look
for an existing helper, component or constant before planning a new one.

## 4. Plan

- A plan is needed for anything beyond a small change in one file:
  `ai/superpowers/plans/<date>-<slug>.md`. It names the files, the order of work, the tests and how
  the result is checked, and it is shorter than the code it describes.
- A spec, `ai/superpowers/specs/<date>-<slug>-design.md`, is needed when behavior appears or
  changes: what a person sees or an API client gets, including empty data and errors.
- **Tasks do not share these files.** The design of a whole part or stage gives the direction; the
  spec of a task links to it and says the details of that task. A plan without a spec says why.
- **Simplest first.** Before the plan look at how the author's other projects next to this one do
  the same: Atrium for the structure and style, FlavorFit-Backend for GraphQL. If the plan needs
  more than they do, it says why, and what the simpler way would lose.
- Both go into one commit before the code.
- **Stop for the author's approval** when the task says «решить в плане», when the plan adds a
  library that is not in the stack, a configuration file, a command, a container or an HTTP route
  that the task does not name, or when it holds a choice that is hard to undo. Otherwise go on.

## 5. Build

- Test first (`ai/rules/testing.md`), in logical commits.
- Between commits, check only the package you touch and those that depend on it.
- **The plan turned out wrong:** a detail is corrected in the plan, in the same branch. If the goal,
  the scope or an approved choice changes, stop and ask.
- **Something else is broken or missing:** do not fix it here. Name it in the report; the author
  decides whether it becomes a task. The exception is what blocks this task.
- **A check fails and the reason is unclear:** find the cause first. After three failed attempts
  stop and report what was tried.
- Library behavior is checked in its documentation or by running it, not recalled.

## 6. Update the docs

What the change made wrong, and nothing else (`ai/rules/docs.md`).

## 7. Review your own work

- Walk `ai/skills/self-review.md` over the whole diff and fix what it finds.
- Then a fresh agent that did not write the code reviews the branch, unless the change is trivial.
  Give it the task, the plan and the diff range, not your own conclusions.
- Judge each finding: fix it, or say in the report why it stays. Fixes go into the commits they
  belong to.

## 8. Check

Run all checks of `AGENTS.md` once, after the last edit, and go through
`ai/rules/definition-of-done.md` point by point. An edit after that means another run.

## 9. Report and stop

Report in Russian, move the task to `In Review` and stop. The report is readable without opening the
diff:

- what was done, point by point, and the name of the branch;
- what was checked, how and with what result; what was not checked;
- «Самопроверка и ревью»: what was found and what was done about it;
- choices made on the way that the author may want to change;
- everything a reader would stop at, with its reason in one line: an unusual construction, a file in
  an unusual place, code that works around a library;
- what was left out and what was noticed on the side.

## 10. Approval

- Only an explicit yes to this branch is an approval. Silence, «продолжай» or a yes to another
  branch is not.
- Requested changes go back through steps 5 to 9 on the same branch.
- A remark that can come up again becomes a rule in `ai/rules/` in the same branch, or a line of the
  task that brings the rule and the code together.
- The author may edit the branch directly: look at their changes first, keep them, and put them into
  the commits they belong to.

## 11. Merge

`ai/skills/merge.md`. Then the task is `Done`, with a comment in the tracker: the commits, and what
was decided or left unchecked.

## Several tasks at once

One session leads (`ai/prompts/orchestrator.md`), each task has its own agent
(`ai/prompts/task.md`).

- **Can run together:** at most three tasks, none blocking another, each in its own app, package or
  module.
- **Run alone:** a change of `tsconfig.base.json`, the root `package.json`, the linter, the task
  runner or CI, and any mass move or rename. Adding a package to the catalog in
  `pnpm-workspace.yaml` is not such a change.
- **One worktree per task.** Nobody works in the main checkout or in another task's worktree. Nobody
  runs `git stash`: all worktrees share one stash. Work is set aside in a commit.
- **Shared files.** `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `ai/map.md`, `AGENTS.md`, `README.md`
  and `ai/decisions/README.md` are touched by many tasks. Change only your own lines and never
  reorder the rest. The branch merged later resolves the conflict (`ai/skills/merge.md`).
- **A shared package is changed by one task at a time.** If two tasks need the same new thing in
  `shared` or `ui`, it becomes a task of its own that comes first.
- **Servers.** A port belongs to its app (`ai/map.md`). When the port is taken, use another one for
  the check; never stop a process you did not start. Stop your own servers when done.
- **Containers.** `pnpm db:up` runs only in the main checkout. A container remembers the folder it
  was created from and does not start again once that worktree is removed.
- **Reviews and merges go one by one.** After each merge the remaining branches are rebased and
  checked again.
