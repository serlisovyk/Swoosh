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

First look with the author's eye. These remarks came back again and again; each one is a finding:

- **"Can this be simpler?"** For every new file, option, helper and dependency: what breaks without
  it today? If nothing that the task asks for, delete it. Is there a shorter way in Atrium or
  FlavorFit-Backend?
- **"What is this?"** For every line you would have to explain in chat: write it plainly, or name it
  in the report.
- **"Why is it here?"** Look at the tree, not only at the diff: `git diff --stat main...HEAD`. No
  file loose in `src` of a package or in `shared/`, no topic inside another topic, helpers of tests
  in `tests/utils/`, those of `apps/api` in `tests/support/`, no component or its styles in the
  `app` folder of Next.
- **"There should be a blank line."** Look at every function with two or more steps.
- **"Look at the commits."** Read `git log --stat main..HEAD` as a story: one step each, no fix of
  an earlier commit at the end, removal apart from new code.

Then the rest:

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
   caller, any comment in the code?
7. **Pages.** Narrow and wide, keyboard, focus, long text, loading, empty, error.
8. **Dependencies.** Is each new one needed, approved and declared where it is imported? Did the
   lockfile change only because of it?
9. **Docs.** Is everything that the change made wrong corrected? Does any sentence present something
   unbuilt as existing?
10. **Commits.** Does each one stand on its own? Is every fix in the commit it belongs to?

A finding is fixed, or it is named in the report with the reason why it stays. Name also what was
not tried by hand: green checks do not cover it.
