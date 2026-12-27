# Check of refunds without a notification (MY-985)

Spec: `../specs/2026-12-27-refund-checks-design.md`.

## Choices

- `orders.payment_status_checked_at`, not null, `now()` by default: the start of a refund is stored
  nowhere today, and the turns need the time of the last question. One column answers both. It lies
  in `orders`, next to `payment_status`, so that the query stays in one module, as the one of unpaid
  orders does.
- The payment queries of `orders` move to `order-payment.repository.ts` first: the old repository
  would outgrow the limit of lines.
- `savePaymentStatus` sets it, so every way to `REFUNDING` starts the wait.
- `payments/refund-checks.service.ts`, the twin of `payment-checks.service.ts`: its own job
  `check-refunds`, so that neither check stops the other. It calls `RefundsService.sync`, what a
  notification goes through.
- An order is marked as checked before Stripe is asked, so a failing one does not stay first.
- `CHECK_AFTER_MS` and `CHECK_LIMIT` of the check of payments are used as they are.

## Order

1. Integration tests `payments-refund-check`, their helpers: fail.
2. The column and its migration, `findRefundingIds` and `savePaymentStatusCheck` of `orders`, the
   service.
3. `apps/api/README.md`.

## Checks

`pnpm verify`, `pnpm test:integration`, and by hand: the built API against a stand-in of Stripe that
keeps its notifications to itself.
