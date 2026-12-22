# Review Lessons Plan

**Goal:** what the author had to point out in milestones 1 and 2 is caught by the linter or in
review. Linear: MY-866.

| What came back                                                               | Where it is caught now                 |
| ---------------------------------------------------------------------------- | -------------------------------------- |
| A returned ternary, an inline `A & { … }`, comments                          | Linter: `oxlint.plugin.ts`             |
| Steps of a test without a blank line                                         | Linter: `jest/padding-around-all`      |
| Order and spacing of imports                                                 | Formatter, since MY-821 and MY-826     |
| Steps of a function without a blank line                                     | `code-style.md`, self-review           |
| Too much: query cost library, schema file, own test databases, health check  | `workflow.md` step 4, self-review      |
| Files in the wrong place: loose constants, validation inside errors, helpers | `code-style.md`, `api.md`, self-review |
| One commit for everything, fixes in a last `refactor` commit                 | `git.md`, self-review                  |
| Odd code that the report did not mention                                     | `workflow.md` step 9, self-review      |

The plugin is a local file: no new library.

## Check

Each lint rule fails on a bad example; `pnpm verify`; the code of `main` is read once by the new
self-review.
