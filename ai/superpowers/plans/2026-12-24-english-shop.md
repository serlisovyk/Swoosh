# English Shop Plan

**Goal:** everything a person sees is in English, and test data names nobody real. Linear: MY-925.
Why: `ai/decisions/2026-12-24-english-shop.md`.

## Files

- `packages/shared`: `formatDate` with one `en-US` formatter instead of a day, a month and a year
  put together by hand.
- `apps/api`: subjects and templates of the letters with their `lang`, labels of statuses, delivery
  and payment, the pickup shops.
- `apps/web`, `apps/admin`: `lang="en"` and the label of the button.
- `packages/ui`: stories and tests; `fonts.css`, the Cyrillic files and the README. `apps/web`: the
  subset of `next/font`.
- Tests and their helpers: Jane Doe and John Smith, `jane@example.com`, Main Street in Springfield.
- `AGENTS.md`, `ai/rules/testing.md`; the specs that quote Russian texts or names.

No migration: labels are not stored, and no operation of the API changes.

## Order

1. Dates.
2. Letters and the labels inside them.
3. Pickup shops.
4. Both front ends and `@swoosh/ui`.
5. The Cyrillic fonts.
6. Test data.
7. Specs.

## Tests

The texts change in the tests first. Tests about letters outside ASCII keep such letters: `é` and
`ö` for lengths, capitals and names, a Chinese name, a Cyrillic look-alike in an email.

By hand: every letter written to a file, both front ends in the browser, a search for Cyrillic over
the whole repository.
