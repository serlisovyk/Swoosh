# Testing

Vitest runs the tests of every package (planned, from MY-817).

## Test first

- Write the test, see it fail for the expected reason, write the smallest code that passes, then
  clean up. A test that was never seen failing proves nothing.
- A bug starts with a test that reproduces it.
- A test for code that already exists is proven by breaking that code once.
- A test changes only when the behavior changes on purpose. It is never skipped or deleted to get a
  green run.

## What to test

- Pure functions: normal, empty and edge values.
- The API through its public entry, in process: the result and each error, including input that is
  refused and access that is denied.
- Components by what a person sees and does: each state that looks different.
- Every app: that it starts and answers or renders.

Not tested: plain constant values (a regular expression is tested), styles, the internals of a
library.

## How

- `describe` names the unit, `test` says the behavior: `rejects a phone without digits`.
- Import `describe`, `test` and `expect` from `vitest`; there are no globals.
- Find elements as a person does: by role and name, then by label, then by text. A test id is the
  last choice.
- Replace only what is outside the unit: the network, the clock. Keep a stub small.
- Wait for a state, never for a time.
- A test creates its own data and does not depend on `.env` or on another test.
