# Stock List Plan

**Goal:** a delivery of many sizes is stored by one request, all of it or nothing. Linear: MY-872.
Behavior: "Stock" in `ai/superpowers/specs/2026-12-23-products-design.md`.

`changeStock` takes a list instead of one size. There is no second operation for one size: a list of
one line does the same, and nothing uses the old form yet.

## Files

- `packages/shared`: the limit of the list.
- `apps/api/src/modules/products/`: the input, the function that counts the new stocks and names the
  wrong lines, two queries of the repository, the service and the resolver.

## Order

1. The spec.
2. The list with its tests.

## How

One transaction locks the sizes in the order of their ids, counts the new stocks, and saves them
with one query. A wrong line stops it before anything is saved.

## Tests

Unit: new stocks, each wrong line, several wrong lines at once. On the database: a delivery of 30
sizes, a wrong line changes nothing, the limits of the list, two lists at once in opposite orders,
the last pair taken twice, the order of the locks, a cart that takes a size meanwhile, roles.
