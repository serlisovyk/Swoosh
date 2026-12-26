# Order history of the storefront: plan

MY-912. Spec: [storefront orders](../specs/2026-12-26-storefront-orders-design.md).

## Choices

- The list is a `ul` whose items hold a `dl`: one markup is a card with labels on a phone and a row
  from 768px, and a screen reader hears each value with its label at both widths. A `table` turned
  into cards by CSS can lose its meaning.
- The list is read with `cache-and-network`, so a new order is in a list opened before it.
- "Order placed" and the page of an order share one table of lines and sums, which moves to
  `features/orders` with "Order not found" and the labels.
- The date, the statuses as `Badge` and the pagination come from what exists. The icon of the menu
  is `layout-list`, already in `ui`.

## Order

1. Move the table, "Order not found" and the labels of payment and delivery to `features/orders`;
   `features/checkout` takes them from its index.
2. Move `readPageNumber` to `shared/utils`, and the notice of the unconfirmed email out of the
   account screen, so the history can use both.
3. `/account/orders` and "My orders" in the menu.
4. `/account/orders/[id]`.
5. `/order?token=…`.
6. Map, README, the spec of the account.

Each step starts with its tests. At the end `pnpm verify`, and a build served on a port of its own
and read with `curl`.
