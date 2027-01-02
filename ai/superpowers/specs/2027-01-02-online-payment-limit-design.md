# The limit of an online payment (MY-1090)

An order paid online is up to $10,000. Payment on receipt has no limit. It adds to
[the orders](2026-12-24-orders-design.md) and
[the checkout](2026-12-26-storefront-checkout-design.md).

## API

- `createOrder` with `ONLINE` and a total above 1,000,000 cents is refused with `VALIDATION_FAILED`
  and `paymentMethod: INVALID`. Exactly 1,000,000 is accepted.
- The total is the one that is charged: after the sale and the promo code, with the delivery.
- A changed total is told first: the buyer may fall under the limit with the new one.
- A refusal changes nothing: no order, the same cart, stock and promo code.

## Storefront

- The way to pay reads "Online by card — up to $10,000", always, so the limit is known before the
  choice.
- After a refusal the form keeps what was typed, and under "Payment:" stands "An order paid online
  is up to $10,000. Choose another way to pay."
- The page `/delivery` names the limit next to the other terms of an online payment.
