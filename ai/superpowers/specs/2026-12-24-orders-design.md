# Orders: checkout

MY-857. What a client of `/graphql` gets.

## Operation

`createOrder(input: OrderInput): Order`, for anyone, a guest or a signed-in user. It needs the
captcha and takes 5 calls in 5 minutes from one address. It orders the whole cart of the caller.

## Input

| Field                   | Rule                                                                 |
| ----------------------- | -------------------------------------------------------------------- |
| `requestId`             | a UUID the client makes for one filled form                          |
| `expectedTotal`         | the total the buyer saw, delivery included, in cents                 |
| `firstName`, `lastName` | required, at most 49 characters each, no links                       |
| `email`, `phone`        | required, the formats of a registration                              |
| `deliveryMethod`        | `PICKUP` or `COURIER`                                                |
| `shopId`                | required for `PICKUP`, refused for `COURIER`                         |
| `address`               | required for `COURIER`, refused for `PICKUP`                         |
| `address.*`             | `region`, `city`, `street`, `postalCode`, `house` (with the flat)    |
|                         | required, `company` optional; at most 100 characters each            |
| `paymentMethod`         | `ONLINE`, `CARD_ON_RECEIPT` or `CASH`                                |
| `comment`               | optional, at most 1000 characters                                    |
| `password`              | optional, 6 to 128; sent when "Create an account" is marked, refused |
|                         | for a signed-in user                                                 |

## Answer

`id`, `number`, `createdAt`, `status` (`PROCESSING`, later also `COMPLETED` and `CANCELLED`),
`paymentMethod`, `deliveryMethod`, `shop` (name and address, `null` for a courier), `items` (`name`,
`slug`, `color`, `size`, `price`, `oldPrice`, `quantity`, `sum`), `subtotal`, `discount`,
`promoCode`, `promoDiscount`, `deliveryPrice`, `total`, and `paymentStatus` of online payment
(`2026-12-24-payments-design.md`).

`total` is `subtotal - discount - promoDiscount + deliveryPrice`. The courier is free when
`subtotal - discount - promoDiscount` reaches `freeCourierFrom`. A `total` of 0 needs no payment,
whatever the method.

## What one order does

All or nothing: it takes the pairs from the stock, spends one use of the promo code, saves the order
with its own copies of names, prices, discount, shop or address, removes the cart and queues the
letter. A code of the cart that does not fit at that moment is not spent and takes nothing off.

A second call with the same `requestId` answers with the order of the first one and does nothing
else, also when both run at once. Whoever knows a `requestId` gets that order, also after a sign-in.
This is safe only while the client makes it at random (`crypto.randomUUID()`) and `createOrder` and
`orderByRequest` never answer with contact data, the address of the buyer or the link token.

## The order of a `requestId`

`orderByRequest(input: { requestId }): Order`, for anyone, 30 calls a minute from one address: a
page that waits for a payment asks every few seconds. The answer is the one of `createOrder`, as the
order is now, also after the account of the buyer is deleted. No order of that id is `NOT_FOUND`, an
id that is not a UUID is `VALIDATION_FAILED` with `requestId`.

## Refusals

Nothing is changed by a refused call.

| `VALIDATION_FAILED` with        | When                                            |
| ------------------------------- | ----------------------------------------------- |
| `cart: REQUIRED`                | the cart is empty                               |
| `cart: UNAVAILABLE`             | a line is sold out, short of stock or withdrawn |
| `expectedTotal: CHANGED`        | the total is not the one the buyer saw          |
| `shopId`, `address`, `password` | `REQUIRED` or `INVALID` by the table of input   |

After `cart` or `expectedTotal` the client reads `cart` again, shows it and lets the buyer send the
form once more.

## "Create an account"

The answer is the same for a free and a taken email: the same order, no cookie, no sign-in.

| Email | What happens                                       | What the buyer gets by email                         |
| ----- | -------------------------------------------------- | ---------------------------------------------------- |
| free  | an account with the name, phone and address of the | the order letter: "We created your account: sign in  |
|       | form; the order is its order                       | with the password from your order."; and the welcome |
|       |                                                    | letter with "Confirm email"                          |
| taken | nothing changes in the account; the order is a     | the order letter: "This email already has an         |
|       | guest order                                        | account: sign in or reset the password."             |

On the screen both see the same, such as "We sent the details of your account by email".

A later `login` with the typed password works only for a free email. So it tells what `register`
tells already; `createOrder` itself tells nothing.

## The order letter

The number, the date, the lines, the sums, the delivery and payment methods, the shop, and a link
`/order?token=<token>` of the storefront. The token alone opens the order, the number does not. The
letter has no text the buyer typed, so the shop can not be used to send one to a stranger.

## Not guaranteed

- A cart changed in another tab is ordered as it is now, if its total is the same.
