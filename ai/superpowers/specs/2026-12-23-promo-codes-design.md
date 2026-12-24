# Promo codes

MY-855. What a client of `/graphql` gets.

## A promo code

`id`, `code`, `percent`, `amount`, `expiresAt`, `minimumSum`, `maxUses`, `uses` and `isActive`.

- `code` is at most 30 characters. It is kept without outer spaces and in capitals, so `sale` and
  `SALE` are one code, and no two codes are equal in that sense.
- The discount is `percent`, 1 to 100, or `amount`, in cents: exactly one of the two.
- `expiresAt`, `minimumSum` (cents) and `maxUses` are limits, and `null` means no such limit.
- `amount` and `minimumSum` are 1 to 100 000 000, `maxUses` is 1 to 1 000 000, and `expiresAt` is
  between the years 2000 and 2100.
- `uses` counts the orders that used the code. Only an order changes it.

## The operations of the administrator

| Operation                                | What it does                                |
| ---------------------------------------- | ------------------------------------------- |
| `promoCodes(input: {page, pageSize})`    | a numbered page, the newest first, `total`  |
| `createPromoCode(input: PromoCodeInput)` | creates a code                              |
| `updatePromoCode(id, input)`, the same   | replaces the code: a limit left out is gone |

`isActive: false` switches a code off. No code is removed. An order keeps the code it used.

A wrong value answers `VALIDATION_FAILED` with the field: `code: TAKEN` for a code that exists,
`percent` and `amount` both `INVALID` when not exactly one of them is set. A code that does not
exist: `NOT_FOUND`.

## A code in a cart

Both operations are open to anyone and answer with the whole [cart](2026-12-23-cart-design.md).

| Operation                       | What it does                                    |
| ------------------------------- | ----------------------------------------------- |
| `applyPromoCode(input: {code})` | puts the code into the cart, instead of another |
| `removePromoCode`               | takes the code out; without one does nothing    |

`Cart.promoCode` is `null` or `{ code, discount, problem }`. `total` is what is left after both
discounts: `subtotal - discount - promoCode.discount`.

## The discount

A code counts only for the lines whose product has no old price: discounts are never added up. The
**full price sum** is the sum of those lines, and both the discount and `minimumSum` use it.

- `percent`: that share of the full price sum, rounded to the nearest cent, a half up.
- `amount`: that many cents, but no more than the full price sum.

## When a code does not fit

The first reason that holds, in this order:

| Reason                | When                                           |
| --------------------- | ---------------------------------------------- |
| `SWITCHED_OFF`        | `isActive` is false                            |
| `EXPIRED`             | `expiresAt` has come                           |
| `USED_UP`             | `uses` has reached `maxUses`                   |
| `NO_FULL_PRICE_ITEMS` | the full price sum is 0, also in an empty cart |
| `BELOW_MINIMUM`       | the full price sum is below `minimumSum`       |

`applyPromoCode` refuses with `VALIDATION_FAILED` and `code` set to the reason, or to `INVALID` for
a code that does not exist. The cart stays as it was, with the code it had.

A code that is in the cart and stops to fit stays there: `discount` is 0 and `problem` is the
reason. It counts again as soon as it fits. `problem` is `null` while it fits.

## Rules

- Applying does not spend a use.
- An edit of a code counts at once for the carts that already hold it.
- One address may call `applyPromoCode` 5 times a minute.
- When the cart of a guest joins the cart of a buyer, the code of the guest cart replaces the one of
  the buyer: it was entered last. Without one the buyer keeps their code.
