# Cart

MY-854. What a client of `/graphql` gets.

## Operations

All are open to anyone, and every one answers with the whole `Cart`.

| Operation                              | What it does                              |
| -------------------------------------- | ----------------------------------------- |
| `cart`                                 | reads the cart                            |
| `addToCart(input: {sizeId, quantity})` | adds pairs to the line of the size        |
| `changeCartItem(input)`, the same      | sets the quantity of the line             |
| `removeCartItem(input: {sizeId})`      | removes the line; without it does nothing |
| `clearCart`                            | removes every line                        |

A line is one size of one color of a product, so `sizeId` names it. No operation takes the id of a
cart, so nobody can ask for the cart of another person.

## The cart

A `Cart` has `items`, the line added first coming first, `subtotal`, `discount`, `total` and
[`promoCode`](2026-12-23-promo-codes-design.md). An empty cart has no items and three zeros. All
money is whole cents.

A line has `sizeId`, `name`, `slug`, `photo`, `color`, `size`, `price`, `oldPrice`, `quantity`,
`maxQuantity`, `state` and `sum`. `photo` is the first photo of the product whose sizes are ready,
with `alt` and `sizes`, or `null`. Names, prices and photos are those of the product now.

`maxQuantity` is the most pairs the line may hold now: the stock, but no more than 10, and 0 for a
withdrawn product.

| `state`            | When                            |
| ------------------ | ------------------------------- |
| `AVAILABLE`        | the stock covers the quantity   |
| `NOT_ENOUGH_STOCK` | the stock is below the quantity |
| `OUT_OF_STOCK`     | the stock is 0                  |
| `WITHDRAWN`        | the product is withdrawn        |

A line keeps the quantity the buyer chose, and counts the smaller of `quantity` and `maxQuantity`.
`sum` is `price` times that count, `discount` adds what the old prices would take more, `subtotal`
is the sums plus `discount`, and `total` is the sums less the discount of the promo code. A size
that the administrator removes takes its lines with it.

## Limits and errors

A cart has at most 20 lines, a line at most 10 pairs.

- `quantity` below 1 or above 10, or a line that would hold more than the stock or than 10:
  `VALIDATION_FAILED` with `quantity: INVALID`. Nothing changes.
- A size that does not exist or whose product is withdrawn, in `addToCart` and `changeCartItem`:
  `NOT_FOUND`. So is `changeCartItem` of a size that is not in the cart.
- A new line in a full cart: `CONFLICT`.

## Who owns a cart

- A guest is found by the cookie `swoosh_cart`, with the attributes of the session cookie. It lives
  30 days from the last change. There is no cookie and nothing is stored until something is added.
  The server keeps only the hash of its token.
- A signed-in user has one cart, on every device. An invalid or ended session means a guest.
- The first cart operation of a signed-in user that carries the cookie of a guest cart moves its
  lines into the cart of the user and removes the guest cart and the cookie. So it happens after a
  login and after a registration alike.
  - A size in both carts gets the sum of the quantities, but no more than the stock and 10. A
    quantity that one of the carts already had is never lowered.
  - Lines that do not fit into 20 are dropped, the newest first.
  - A guest cart without lines is removed the same way.
  - An addition of the guest that is still running at that moment is waited for and moved too.

A guest cart that was not changed for 30 days is removed by a nightly job. The cart of a user is
removed only with the user.

## Not guaranteed

- A cart reserves nothing: the stock is taken by an order.
- Two first additions of one guest at the same moment may make two carts; the cookie keeps one.
