# API Common Rules and Shared Code Plan (MY-936)

**Goal:** The rules and the shared code that MY-937, MY-938 and MY-939 build on: named exports, a
limit of file length, and one place for what the API repeats. Nothing a client sees changes, except
new descriptions in the schema.

No spec: no behavior appears or changes. No new library.

Approved by the author, with these choices: `packages/ui` keeps every component public; durations
use helpers of our own in `shared/utils`; only one-off messages of errors and logs move in place,
subjects of letters and identifiers stay constants; the limit of tests with the database is a flag
of `test:integration`; the lint rule has no spec.

## What is there today

- `export *`: 22 lines, and 5 of `export type *`, in 1 file of `apps/api` (`shared/utils`), 7 of
  `packages/shared` and 6 of `packages/ui`.
- Longer than 300 lines in `apps/api/src`: `cart.service.ts` (428). Longer than 400 in tests: 18
  files of `apps/api/tests/integration`, from `payments` (1274) to `cart` (403).
- `{ limit: 5, ttl: minutes(5) }`: 10 constants. `{ limit: 5, ttl: minutes(1) }`: 2.
- Trim, not empty, not longer: 20 input fields and the bodies of `AddressField` and
  `AddressLineField`.
- "The row was not inserted": 9 repositories, each with its own constant.
- `createPageType`: 12 page classes.
- Durations: `30 * 24 * 60 * 60`, `3_600_000`, `300_000`, `1_860_000` and plain milliseconds.
- `jest.setTimeout` in 17 specs with the database: 20000 or 30000. The others have the default 5 s.
- `@ObjectType` 59 times and `registerEnumType` 14 times, all in modules, none in `common`.

## Tried in the worktree

- Oxlint 1.98 has no rule against `export *`; `oxc/no-barrel-file` counts loaded modules. A rule of
  our plugin on `ExportAllDeclaration` reports all three forms.
- `max-lines` counts blank lines; overrides give 300 and 400, a later override turns it off for the
  listed files. With the list above the repository has no other report.
- `drizzle-kit generate` reads tables that import value sets from `*.enums.ts` with
  `registerEnumType`, by a relative path and by `@/`: "No schema changes"; an added value made a
  migration.
- A decorator of `Field`, `Transform`, `IsOptional`, `IsNotEmpty`, `MaxLength` on all 22 places:
  schema test and 399 tests pass, and the answers of the validation pipe for 12 input classes with
  empty, blank, long and wrong values are the same as before.
- Oxfmt: a group for `./templates/*` before the sibling `input` moves only the imports of
  `email.service.ts`.

## Order of commits

Each new function: its test first, seen failing, in the same commit.

1. `refactor`: name every export. Remove from `index.ts` what nothing outside uses: `LockedSizes`,
   `OrderProof`. `packages/ui` keeps every component in its public entry.
2. `build`: `swoosh/no-export-all` in `oxlint.plugin.ts`; `max-lines` in `oxlint.config.ts`, 300 for
   `apps/api/src`, 400 for tests, and the 19 exceptions.
3. `refactor`: `rethrowAsFieldErrors`, `findNulFields`, `toFieldErrors` in `validation.utils.ts`;
   `createValidationPipe` moves to `validation.pipe.ts`, so nothing imports in a circle.
4. `refactor`: `TextField(maxLength, { isOptional })` in `common/validation`, used by the 20 fields.
   One `AddressField({ isOptional })` in `identity/users`; `AddressLineField` goes. Not covered:
   email of a new user and promo code (other normalizing), search fields (may be empty).
5. `refactor`: `requireInsertedRow(rows, entity)` in `common/database`, used by the 9 repositories.
6. `refactor`: `PageModel` with `total` in `common/pagination/pagination.models.ts`; each page
   extends it and declares `items`.
7. `refactor`: `FIVE_PER_MINUTE_LIMIT` and `FIVE_PER_FIVE_MINUTES_LIMIT` in `common/throttler`.
8. `refactor`: durations in `src` and tests written with `seconds`, `minutes`, `hours`, `days` of
   `shared/utils/time.utils.ts`; `toSeconds` next to them for the `_SECONDS` constants.
9. `refactor`: the rest of `common` and `shared`: order of constants and types, one-off messages in
   place, `CHECKSUM_MODE`, `REQUEST_LEVEL` with its type, blank lines in the letters, the template
   group in `oxfmt.config.ts`.
10. `feat`: descriptions of `page`, `pageSize`, `total` and of the `id` of `IdArg`;
    `schema.graphql`.
11. `test`: `--testTimeout=30000` in `test:integration`; the 17 `jest.setTimeout` go.
12. `refactor`: tests of the API import through the indexes; an index gets what they need. By file
    stay the tables, what an index would turn into a cycle and folders without one.
13. `docs`: `ai/rules` (code style: groups of constants and types, `*.models.ts`, `*.enums.ts`,
    one-off texts, named exports, imports of tests, file length; api: text fields, inserted rows,
    pages, limits, durations; testing) and `ai/map.md`.

## Border with the next tasks

In the modules this task only puts the shared code in: commits 1, 4 to 8. It does not reorder their
constants and types, move classes to `*.models.ts` or `*.enums.ts`, inline their texts, describe
their fields, remove repeated `user.id` or split `cart.service.ts`: MY-937, MY-938, MY-939. It does
not split specs: MY-940, MY-941, MY-942. The exception of `cart.service.ts` leaves with MY-939, of
the specs with MY-940 to MY-942; `cart.integration.spec.ts` (403) is in no list of theirs and
belongs to MY-942.

## Check

The checks of `AGENTS.md`, `pnpm test:integration` included; `pnpm db:generate` says "No schema
changes"; the diff of `schema.graphql` is descriptions only; planted `export *` and a file over the
limit fail `pnpm lint`; on a running API a request with wrong fields and one over a limit.
