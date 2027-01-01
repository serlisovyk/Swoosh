# Plan: the code of the API by the rules (MY-1077)

There is no spec: a client of the API gets the same. The two places where that is not so, both of
`moveCategory`, are below.

## Changes

- Files of constants and of types get the order of `code-style.md`.
- Durations: `*_LIFETIME_MS` from `days` and `hours`; `toSeconds` where a cookie or a link of the
  storage wants seconds.
- A wait leaves conditions and returned expressions and gets a name.
- Functions that build a condition move from repositories to `*.utils.ts`, the order of the reviews
  to a file of constants.
- The limit of unused files and its transaction move from `uploads.repository` to the service, the
  answer of `delivery` to `DeliveryService`, the query of `create-test-data` to `PageTitlesService`,
  which the script calls without an author.
- Shapes, `Pick` and `Omit` of signatures get names; `found` and `data` say what they hold.
- Guards, named values, codes taken from their objects, blank lines.
- Exports that nobody uses go.
- `moveCategory`: a place over 100, the most that `categories` gives, is refused, and an id in
  capitals is found, as by the other mutations. A test for each comes first.
- `myReview` takes `productId` with `@IdArg()`.
- One thing is described with the same words in the schema; `schema.graphql` is written again.

The place is checked in the service, next to its lower limit. A class of `@Args()` would get the
`id` too and refuse it as unknown.

## Order of work

This plan, then a commit for each line above, `refactor:`, `fix:` or `docs:`.

## Check

Types, unit tests and the linter between commits; integration tests of the touched modules, and all
of them at the end. In `schema.graphql` only descriptions differ. The test data is created on a
database of its own, for the change of the script.
