# Favorites Plan

**Goal:** the favorite products of a signed-in user. Linear: MY-853. Behavior:
`ai/superpowers/specs/2026-12-23-favorites-design.md`.

## Files

- `apps/api/src/modules/favorites/`: table, repository, service, resolver, input.
- `apps/api/src/modules/products/`: `CatalogService` is exported and gives the ids that are on sale
  and a page of cards for a list of ids.
- `packages/shared`: `FAVORITES_MAX`.
- A migration with the table.

## How

- The key of the table is the user and the product, so a repeated add is one row: on conflict it
  gets the time of now. The rows are written in the order of their ids, so two calls at once do not
  deadlock.
- The module asks the catalog which ids are on sale, both to add and to list. It does not read the
  products.
- The list reads at most `FAVORITES_MAX` ids, and the catalog makes a page of those on sale. One
  limit for a call and for reading: nothing to check under a lock on write.

## Order

1. The cards of the catalog are built by one method.
2. Adding, removing and the ids.
3. The list.
4. The map.

## Tests

`tests/favorites.integration.spec.ts`, through GraphQL.

## Check by hand

The built app on its own database: every operation as a guest and two users, and the errors.
