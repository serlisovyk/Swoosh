# Reason of a cancellation (MY-984)

Spec: `../specs/2026-12-27-cancellation-reason-design.md`.

## Choices

- One input class holds `reason` by `@TextField(..., { isOptional: true })`; `OrderStatusInput` and
  the input of `refundOrder` take it from there.
- `OrderStatusService.cancel` takes the reason and writes it in the same `UPDATE` as the status, so
  a canceled order never lacks it. `OrderPaymentService.cancel` passes it on; the job that cancels
  unpaid orders passes none.
- The check "a reason, but nothing is canceled" stands before the change: by the asked status in
  `changeOrderStatus`, by the locked order in `refundOrder`.
- `toOrder` drops the reason, `toOrderDetails` gives it, `toGuestOrder` lists its fields by name, so
  it stays without it.
- The letter shows it by the style that keeps line breaks in the letter of the contact form.

## Files

- `apps/api/src/modules/sales/orders`, `apps/api/src/modules/sales/payments` (`refundOrder` and
  `startRefund` only), `apps/api/src/common/email`, `apps/api/drizzle`, `apps/api/schema.graphql` by
  `pnpm schema:write`.
- `packages/shared/src/constants/field-limits`.
- `apps/web/src/features/orders`: the query and `OrderDetailsView`; `features/privacy`.

MY-985 works in `modules/sales/payments` at the same time and does not touch `refundOrder`. If both
add a migration, the branch merged later makes its own again.

## Order

Tests first.

1. The limit, the column, the migration, `changeOrderStatus`, the types.
2. `refundOrder`.
3. The letter.
4. The storefront: the page of the order, the privacy page.

## Tests

- On the database: a reason saved with a cancellation and with a refund; none given; refused with
  `COMPLETED`, in a refund of a completed order and in a repeated refund, with nothing changed; too
  long, only spaces; an unpaid order canceled by the shop; the text in no answer of `myOrders`,
  `orderByRequest`, `guestOrder` and `guestOrders`.
- The letter: with a reason, with markup and line breaks in it, without one as before.
- The page of the order in the storefront: with and without a reason.

## Checks

`pnpm verify`, `pnpm test:integration`, `pnpm test:e2e`; requests by hand on a running API, errors
included; the letter opened in a browser.
