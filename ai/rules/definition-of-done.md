# Definition of Done

Gone through point by point before a branch is handed over. A point that does not apply is skipped,
not marked as done.

## The task

- Every point of «Готово когда» was seen working, not concluded from the code.
- Nothing outside the task was changed.

## Code

- It follows the rules of its area in `ai/rules/`.
- Nothing is left behind: dead code, unused exports and dependencies, probe files, debug output.
- No second copy of something that already exists in the repository.
- A new dependency is in the stack of `AGENTS.md` or was approved, and is declared in the package
  that imports it.

## Tests

- New behavior has a test that was seen failing without it. A fixed bug has a test that reproduces
  it.
- No test was weakened, skipped or deleted to get a green run.

## API

- Changed operations were called on a running server, including refused input and missing data.
- A change of the database schema has its migration.

## Pages and components

- Used in the browser at 360, 390, 768 px and at desktop width, by mouse and by keyboard. No
  horizontal scroll, no errors in the console.
- Loading, empty and error states exist where data is read.
- Compared with the design, when it has this page or component.

## Docs

- Everything the change made wrong is corrected; planned marks of what was built are gone; links
  work.

## Checks

- Every check of `AGENTS.md` ran after the last edit and passed. Its output was read.
- What could not be checked is named in the report.
