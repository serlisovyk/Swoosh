# Guest Orders Plan

**Goal:** `guestOrders`, open to anyone: the list of orders without the data of buyers. Linear:
MY-978. Behavior: `ai/superpowers/specs/2026-12-27-admin-panel-design.md`, "Stage 3: guest view".

## Shape

- `GuestOrder` picks its fields from `OrderDetails`, so a new field of an order stays closed until
  it is named here. `GuestOrdersPage` is `OrderDetailsPage` with these items.
- `GuestOrdersInput` is `AdminOrdersInput` without `search`, with `number`, a whole order number.
- `findPage` reads the page for both queries; for a guest the service copies the open fields into
  new objects. The number is one more condition of `toListFilter`.
- 30 calls a minute, as `orderByRequest`.

## Files

`apps/api/src/modules/sales/orders`, `apps/api/schema.graphql` by `pnpm schema:write`.

## Tests

`tests/integration/sales/orders/order-guest.integration.spec.ts`: every field of the answer, taken
from the schema, holds no value of the buyer; who may call; each filter, both sortings, the number,
the counts; the limit; the `id` alone neither opens nor pays the order.

## Check

The commands of "Checks" in `AGENTS.md` without `test:e2e`, and the query on a running server.
