# Online payment

MY-860. What a client of the API, Stripe and a buyer get. Stripe Checkout, its hosted page, in test
mode.

## Operations

| Operation                       | Who    | Answer         | Limit of its own |
| ------------------------------- | ------ | -------------- | ---------------- |
| `payOrder(input): PaymentLink`  | anyone | `url`          | 10 a minute      |
| `refundOrder(id): AdminOrder`   | admin  | the order      |                  |
| `POST /payments/stripe/webhook` | Stripe | `200`, no body |                  |

`Order`, `OrderDetails` and `AdminOrder` get `paymentStatus`, `null` when nothing is paid online:
payment on receipt, or a total under 50 cents (Stripe can not charge less than $0.50).

| `paymentStatus` | Meaning                                  |
| --------------- | ---------------------------------------- |
| `UNPAID`        | the money has not arrived                |
| `PAID`          | the whole total is paid                  |
| `REFUNDING`     | the money is on its way back             |
| `REFUNDED`      | the money is returned                    |
| `REFUND_FAILED` | Stripe could not return it: staff to act |

It is apart from `status`: a paid order stays `PROCESSING` until the staff completes it.

## `payOrder`

`input` has exactly one proof that the order is the caller's; more or none is `VALIDATION_FAILED`.

| Field       | Who uses it                                                    |
| ----------- | -------------------------------------------------------------- |
| `orderId`   | a signed-in buyer, for an order that `myOrder` shows them      |
| `token`     | anyone with the link from a letter                             |
| `requestId` | the browser that has just sent `createOrder`, a guest included |

- An unknown order, or one of someone else, is `NOT_FOUND`.
- An order that can not be paid now is `CONFLICT`: not `ONLINE`, not `PROCESSING`, or its
  `paymentStatus` is not `UNPAID`. The client reads the order again to see why.
- `url` is the page of Stripe, good for an hour. A second call in that hour, also at the same
  moment, answers the same page. Later it answers a new one, until the order is 2 hours old: then
  `CONFLICT`.
- Stripe fails or does not answer: `INTERNAL`, nothing is charged, the buyer may try again. The same
  without keys, outside production.

The page shows one line, `Swoosh Store order #10001`, with the total in dollars, as the shop shows
it, and the email of the order. Cards only, Apple Pay and Google Pay included. A declined card stays
on that page with the reason of Stripe, and the order stays `UNPAID`; so does a closed tab. The page
is always in English, whatever the language of the browser.

After the payment Stripe returns the browser to `<WEB_URL>/payment/success`, after «back» to
`<WEB_URL>/payment/cancelled` (pages of MY-911). Neither address holds a token or an id, and neither
proves a payment: only `paymentStatus` does. It may lag a few seconds behind the redirect. A guest
reads it with `orderByRequest`, see [orders](2026-12-24-orders-design.md).

## Unpaid orders

The shop waits 2 hours from the making of the order for an `ONLINE` payment. Then it cancels the
order by itself, as `changeOrderStatus` to `CANCELLED` does: the pairs and the use of the promo code
go back, the buyer gets the letter, and `statusChangedBy` is `null`.

- A page of Stripe that was opened in time stays good for its hour, and the order waits with it: 3
  hours at most, and up to 5 minutes more until the check comes.
- Every 5 minutes the shop asks Stripe about the pages that are 5 minutes old and have no answer
  yet: a payment without a notification makes the order `PAID`, with the same letter.
- While Stripe does not answer about the page of an order, the order is not cancelled.
- A page that Stripe no longer knows, such as one of another test account, ends with its hour.
- Orders with payment on receipt, and totals under 50 cents, are never cancelled.
- A payment that arrives while the order is being cancelled makes it `PAID`, or is returned.
- Without keys, outside production, nothing is checked and nothing is cancelled.

## Money that the shop does not keep

Each is returned in full by itself:

- a payment for an order that was cancelled meanwhile: `REFUNDING`, later `REFUNDED`;
- a second payment for a paid order: the order does not change;
- a sum or a currency other than the one of the order: the order stays `UNPAID`, the log has an
  error.

An order's lines and sums can not be changed, so there is no payment for an outdated total.

## Refunds

- Full only, by an administrator: `refundOrder(id)`.
- From `PAID`, `REFUND_FAILED` and `REFUNDING`, the last one to push a stuck refund again. Anything
  else is `CONFLICT`, no order is `NOT_FOUND`. A second click does not return the money twice.
- A `PROCESSING` order is cancelled by the same call: the pairs and the use of the promo code go
  back. A `COMPLETED` or `CANCELLED` order keeps its status and the stock.
- The answer says `REFUNDING`. Stripe is called right after; `REFUNDED` or `REFUND_FAILED` follows.
- A refund made in the dashboard of Stripe shows the same way, but never cancels the order. A
  partial one is not tracked: the order stays `PAID`, and `refundOrder` returns the rest.

## Statuses of an order

Two moves of the order status now depend on the payment. A refused one is `VALIDATION_FAILED` with
`status: INVALID`.

| Move to     | Allowed when `paymentStatus` is             |
| ----------- | ------------------------------------------- |
| `COMPLETED` | `null` or `PAID`                            |
| `CANCELLED` | anything but `PAID`: first return the money |

## Letters

- The letter of an `UNPAID` order says that it waits for the payment: pay on its page within 2
  hours, or it will be canceled.
- The letter about a cancellation adds «We did not receive the payment within 2 hours» only when the
  shop canceled the order by itself.
- «Payment received» when the order becomes `PAID`; «Money returned» when it becomes `REFUNDED`.
  Each has the number, the sum and the link to the order.
- No letter for a declined or abandoned payment, or for a failed refund.

## The notification address

The signature is checked over the bytes as they came, at most 100 kB.

| Request                                     | Answer                       |
| ------------------------------------------- | ---------------------------- |
| no signature, a wrong one, older than 5 min | `400`, nothing changes       |
| repeated, late, unknown, or not our session | `200`, nothing changes       |
| the database or Stripe is down              | `500`: Stripe sends it again |
| no keys, outside production                 | `503`                        |
