# Categories Plan

**Goal:** categories that anyone reads and an administrator changes. Linear: MY-843. Behavior:
`ai/superpowers/specs/2026-12-23-categories-design.md`.

The first plain feature of this kind: products, the blog and promo codes copy its shape.

## Files

- `apps/api/src/modules/categories/`: table, repository, service, resolver, input, types, constants,
  utils.
- `packages/shared`: the pattern of a slug, its limit and the limit of a position.
- `apps/api/src/shared/utils/`: `trimText` moves there from `users`, which keeps it to itself.
- A migration with the table.

## How

- The database refuses a duplicate: a unique index on `lower(name)` and one on `slug`. The service
  turns the refusal of an index into `TAKEN` of its field, so two requests at once are covered.
- The query of the list has a limit; nothing limits how many are stored.
- The input of an update is the input of a creation with every field optional.

## Tests

On the test database, through GraphQL: the order, one by slug, each error, two equal requests at
once, who may call what. The pattern of a slug in `shared`.

## Check by hand

The built app on its own database: every operation as a guest, a user, a manager and an
administrator, and the errors.
