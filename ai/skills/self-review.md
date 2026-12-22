---
name: self-review
description:
  Read the whole diff of a Swoosh task branch line by line before handing it over. Use at the review
  step of a task, by the agent that wrote it and by the orchestrator of a batch.
---

# Self-review

Read `git log --stat main..HEAD`, then `git diff main...HEAD` from the first line to the last. Read
what is there, not what you remember writing. The rules are in `ai/rules/`; this is the order to
look in.

1. **The task.** Open it again. Is each step done and each point of «Готово когда» true? Is there
   anything in the diff it did not ask for?
2. **Wrong results.** For every condition, loop and query: what happens with nothing, one, many, the
   largest allowed, two at the same moment? Is every promise awaited? What does a person see when it
   fails?
3. **Input and secrets.** Is all input checked and limited? Can something private reach a log, an
   error message, the browser or git?
4. **Tests.** Would each test fail if the code were broken? Break the most important line once and
   see. Is an error case missing?
5. **Place and names.** Is each file where `ai/map.md` and the rules put it? Does a name say what
   the thing is? Search the repository for a twin of each new helper, constant and component.
6. **Less.** What can be deleted: an unused export, an option nobody passes, a wrapper with one
   caller, a comment that repeats the code?
7. **Pages.** Narrow and wide, keyboard, focus, long text, loading, empty, error.
8. **Dependencies.** Is each new one needed, approved and declared where it is imported? Did the
   lockfile change only because of it?
9. **Docs.** Is everything that the change made wrong corrected? Does any sentence present something
   unbuilt as existing?
10. **Commits.** Does each one stand on its own? Is every fix in the commit it belongs to?

A finding is fixed, or it is named in the report with the reason why it stays. Name also what was
not tried by hand: green checks do not cover it.
