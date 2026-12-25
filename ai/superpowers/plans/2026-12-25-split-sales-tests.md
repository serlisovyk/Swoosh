# MY-942: the tests of `sales`, divided by topic

No behavior and no file in `apps/api/src` changes.

## Files, in `apps/api/tests/integration/sales`

| Now               | After                          | Holds                                           |
| ----------------- | ------------------------------ | ----------------------------------------------- |
| `payments`        | `payments-pay`                 | `payOrder`                                      |
|                   | `payments-notification`        | the notifications of Stripe about a payment     |
|                   | `payments-refund`              | `refundOrder`                                   |
|                   | `payments-refund-notification` | the notifications about a refund                |
|                   | `payments-check`               | the check of payments                           |
|                   | `payments-cancel-unpaid`       | orders that were not paid in time               |
| `orders`          | `orders-create`                | what an order holds after `createOrder`         |
|                   | `orders-refusals`              | what `createOrder` refuses                      |
| `order-status`    | `order-status`                 | which status may follow, and who may set it     |
|                   | `order-status-effects`         | letters, stock and promo codes, the same moment |
| `cart`            | `cart`                         | reading the cart and adding to it               |
|                   | `cart-add-limits`              | what an addition refuses                        |
| `cart-promo-code` | `cart-promo-code-apply`        | applying and replacing a code                   |
|                   | `cart-promo-code-kept`         | the code that a cart keeps, also on a join      |

## Order of work

1. Divide: tests and their local functions move with their text unchanged.
2. Helpers in `tests/support/utils`, for what at least two files need: `cart`, `orders`, `payments`
   and a new `promo-codes.utils.ts`. The other files of `sales` use them too.
3. `test.each` and removals only where the outcome is the same. Tests of requests at the same moment
   all stay.
4. The five files leave `UNSPLIT_FILES`.

## Check

- The number of tests of `sales` is the same before and after, less each removal.
- One changed helper path is broken on purpose and its test is seen failing.
- The time of the `sales` files before and after; `pnpm verify`; `ai/rules/testing.md` stays.
