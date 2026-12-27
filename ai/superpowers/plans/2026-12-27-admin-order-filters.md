# Admin Order Filters Plan

**Goal:** `adminOrders` filters and sorts the orders, counts them by status and gives the photo of
each pair. Linear: MY-975. Behavior: `ai/superpowers/specs/2026-12-27-admin-panel-design.md`, "Stage
2: list of orders".

## The API

- `AdminOrdersInput` gets `paymentStatus`, `paymentMethod`, `deliveryMethod` and `sort`, all
  nullable. `OrderSort`: `NUMBER_ASC`, `NUMBER_DESC`, `TOTAL_ASC`, `TOTAL_DESC`. Without it the
  newest first, as now; orders of one total go by number, the newest first.
- `OrderDetailsPage` gets `statusCounts`: every status with its count, zero included, under the
  search and the filters but not under `status`.
- `OrderDetailsItem` gets `photo: CatalogPhoto`, the first ready photo of the product now, or null.
  `myOrder`, `orderByToken` and `adminOrder` give the same type, so they have it too.

## Files

All in `apps/api/src/modules/sales/orders`, except the last.

- `orders.utils.ts`: `toOrderTotal()`, the total of an order as one SQL expression, used by the
  sorting and by the sum of a day; the order of a list; the condition of the search and the filters.
- `orders.repository.ts`: the sorted page and one grouped query for the counts.
- `order-history.service.ts`: the counts, and the photos of a page in one query.
- `orders.enums.ts`, `orders.input.ts`, `orders.models.ts`, `orders.types.ts`, `orders.resolver.ts`.
- `catalog/products/products.service.ts`: `findMainPhotos(productIds)`.

Then `apps/api/schema.graphql` by `pnpm schema:write`. No migration.

## Order

1. The sum of a day uses `toOrderTotal()`; the tests of the bot stay green.
2. Filters, 3. sorting, 4. counts, 5. photos: each with its tests first, in one commit with them.

## Tests

`tests/integration/sales/orders/order-list.integration.spec.ts`: each filter, two together, both
directions of both sortings, the total of the order by the sort equal to `total` with several pairs,
a promo code and delivery, equal totals, the counts with a search, a filter and a chosen status, a
pair with a photo and without, one query for the photos of a page, a call without the new fields, a
buyer is refused.

## Check

The commands of "Checks" in `AGENTS.md`, `pnpm test:integration` among them, and the operation on a
running server.
