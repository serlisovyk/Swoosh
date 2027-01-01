# Plan: size of the admin panel and the fonts, a coverage threshold (MY-1088)

There is no spec: nothing changes for a visitor or an API client, only the checks.

The other projects of the author already do this: Atrium and Portfolio keep one `.size-limit.json`
in the root, Atrium and 2048 fail below a coverage threshold.

## Files

- `.size-limit.json` moves from `apps/web` to the root and gets the fonts and the admin panel.
  `size-limit` and `@size-limit/file` move to the root `package.json`, the script `size` of the
  storefront goes away.
- `package.json`: the scripts `test:coverage` and `lint:fix`, the stack in `description`.
- `jest.config.ts` of `web`, `admin`, `ui`, `forms` and `shared`: what is counted and the threshold.
- `.github/workflows/ci.yml` and `verify`: tests with coverage in place of the tests without it.
- `README.md`, `apps/web/README.md`, `AGENTS.md`, `ai/map.md`, `ai/rules/testing.md`.

## Choices

- **Limits of size** are the size of today plus less than a tenth, as in Portfolio. What the panel
  loads on demand is counted apart from its entry file, as in Atrium: otherwise the charts hide the
  growth of the rest.
- **The fonts are counted once**, in the storefront: the panel has the same files of `@swoosh/ui`.
- **`test:coverage` is `turbo run test --concurrency=1 -- --coverage`**, so the packages need no
  second script. One package at a time, as in Atrium: counting makes the tests slower, and all at
  once on four cores some of the panel ran out of time.
- **Thresholds per package**, a little below today. One number for all would be that of the weakest.
- **Not counted**: types, constants, `index.ts`, stories, generated code and helpers of tests. There
  is nothing in them to test.
- **The API has no threshold.** Its tests without a database reach about a third of the code; the
  rest is covered by the tests with the database, which CI runs in three parts. One number for both
  needs the reports of the parts to be merged, a tool more than the task needs.

## Order of work

1. `docs:` this plan.
2. `build:` one file of limits in the root, with the fonts and the panel.
3. `test:` the thresholds and `test:coverage`; `ci:` CI and `verify` run it.
4. `chore:` `lint:fix` and the description.
5. `docs:` what the change made wrong.

## Check

- `pnpm verify`.
- `pnpm size` fails with a limit set below the size.
- `pnpm test:coverage` fails when the tests of one feature are taken away, and names the threshold.
- `pnpm lint:fix` fixes a broken rule in a `.ts` and a `.css` file.
- After MY-1076, MY-1078 and MY-1079 are merged: rebase, measure again.
