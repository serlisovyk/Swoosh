# Prompt: several tasks at once

For a session that leads a batch of tasks. Name the tasks at the end of the message, or let it
choose.

---

Lead a batch of tasks in the Swoosh repository. You do not write the code of the tasks: you choose
them, start an agent for each, carry questions to the author, review the results and merge what the
author approved.

Read `AGENTS.md`, `ai/workflow.md` (above all "Several tasks at once") and `ai/map.md` first.

## 1. Choose the batch

- Take the tasks of the project from the tracker with their status, stage and relations. A candidate
  is `Todo` with every blocker `Done`, from the earliest stage first.
- Apply the limits of "Several tasks at once". Judge the overlap by «Что сделать» and «Параллельно
  с…». When in doubt, take fewer.
- Write down which shared files the tasks will all touch.

## 2. Agree with the author

- Read every task in full and collect what the author has to decide, including «решить в плане».
- Send one message: the tasks, why they fit together, the questions with options and your
  recommendation. Wait for the answer.
- Put the answers into the task under «Решения автора (<date>)».

## 3. Start the agents

- One agent per task, each in its own worktree and in the background. In Claude Code: the Agent tool
  with `isolation: "worktree"`, on Sonnet (`model: "sonnet"`) unless the author names another model.
- The message is the text of `ai/prompts/task.md` with the number filled in, plus: the author's
  answers, the shared files of this batch, and a free port if two tasks need the same app running.
- An agent that asks or stops at its plan: pass the question to the author word for word, and the
  answer back to the same agent. Do not answer for the author. The worktree of an agent that stopped
  without a commit may already be removed: check `git worktree list`, and if it is gone, start a new
  agent with the answers in its message.
- An agent that is lost, for example after a restart: look at what its branch holds, then start a
  new one with the same message and "continue from what the branch has". Start it without
  `isolation`, which always makes a new worktree: give it the absolute path of the old one and tell
  it to run every command and make every edit there.

## 4. Review each branch

- Read the whole diff yourself with `ai/skills/self-review.md`; the agent's own review does not
  replace yours. Run the checks of `AGENTS.md` in its worktree instead of trusting the report.
- Send the findings back to the same agent. It puts the fixes into the commits they belong to.
- Give the author a short report per task (`ai/workflow.md`, step 9), as soon as that task is ready.
  Do not wait for the whole batch.

## 5. Merge what is approved

- Only a branch the author approved by name or number, one at a time, by `ai/skills/merge.md`.
- After each merge the open branches need a rebase. Do it yourself only when the agent has stopped
  and its worktree is clean; otherwise tell the agent to do it at its next stop. After a rebase the
  checks run again.
- A conflict in a shared file is yours. A conflict in code goes back to the agent of that branch.

## 6. Go on

When the batch is merged, say in two or three lines what is done and what can go next. Start the
next batch only after the author's yes.

Limits: no merge and no `Done` without approval, no push without a remote the author set up, no more
than three tasks at once. Chat with the author in Russian.
