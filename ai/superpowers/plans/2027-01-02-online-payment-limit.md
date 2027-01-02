# Plan: the limit of an online payment (MY-1090)

What it does: [the spec](../specs/2027-01-02-online-payment-limit-design.md).

## Files

- `packages/shared`: `ONLINE_PAYMENT_MAX` beside `PRICE_MAX`, in cents.
- `apps/api`: the check in `OrdersService.checkOut`, after the check of the total and before the
  stock is taken; the description of `paymentMethod` in the schema.
- `apps/web`: the label in `PAYMENT_CHOICES`, the message of `PAYMENT_FIELD`, a sentence in
  `PaymentWays`.

## Choices

- The option is not switched off above the limit: a radio group of `@swoosh/ui` switches off only as
  a whole, and such orders are rare. The label and the refusal are enough.
- The code is `INVALID`, as for a shop that can not be chosen; no new code is needed.

## Order of work

1. `docs:` the spec and this plan.
2. `feat:` the constant and the check of the API, with its integration test.
3. `feat:` the storefront, with its tests.

## Check

- Integration: above the limit online, at the limit online, above the limit in cash.
- The checkout and `/delivery` in the browser at 360 and 1440 px, with a product above the limit.
