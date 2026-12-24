# Orders: history and statuses

MY-858. What a client of `/graphql` gets. Checkout: `2026-12-24-orders-design.md`.

## Operations

| Operation                      | Who            | Answer          | Limit of its own |
| ------------------------------ | -------------- | --------------- | ---------------- |
| `myOrders(input)`              | signed         | page of `Order` |                  |
| `myOrder(id)`                  | signed         | `OrderDetails`  |                  |
| `orderByToken(input)`          | anyone         | `OrderDetails`  | 20 a minute      |
| `adminOrders(input)`           | manager, admin | page of details |                  |
| `adminOrder(id)`               | manager, admin | `AdminOrder`    |                  |
| `changeOrderStatus(id, input)` | manager, admin | `AdminOrder`    |                  |

- A page takes `page` and `pageSize`, the newest order first. An empty list is `items: []`,
  `total: 0`.
- `OrderDetails` is an `Order` with `firstName`, `lastName`, `email`, `phone`, `comment`, `address`
  (`null` for a pickup), and `productSlug` in each line: the current address of the product page,
  `null` when the product is no longer sold. Names and prices stay as they were bought.
- `AdminOrder` is an `OrderDetails` with `statusChangedAt` and `statusChangedBy` (`name`, `email`).
  Both are `null` while nobody changed the status. `statusChangedBy` alone is `null` when the shop
  did it by itself.
- `createOrder` answers as before: no contact data.

## Whose order it is

A buyer's own orders are:

- the orders made while signed in, or that opened the account;
- once the email is confirmed, every guest order made with that email: before or after the
  confirmation, before or after the registration.

Nothing is copied or moved: the list is found when it is read. An order made by another signed-in
user stays theirs, whatever email was typed into it.

`myOrder` of someone else's order, of a guest order with an unconfirmed email and of no order answer
the same: `NOT_FOUND`.

`orderByToken` takes the `token` of the link in the letter. The token alone opens the order, signed
in or not; an unknown one is `NOT_FOUND`. A number or an id opens nothing.

## The admin list

`status` filters. `search` finds a part of the email, the phone or the full name, in any case, and
the exact number. Both are optional and work together.

## Statuses

| From         | To                       |
| ------------ | ------------------------ |
| `PROCESSING` | `COMPLETED`, `CANCELLED` |
| `COMPLETED`  | nothing                  |
| `CANCELLED`  | nothing                  |

- `changeOrderStatus` takes `status`. A move that the table does not have, the same status included,
  is `VALIDATION_FAILED` with `status: INVALID`. No order: `NOT_FOUND`.
- A move that the payment does not allow is refused the same way: `2026-12-24-payments-design.md`.
- Of two changes at the same moment, one passes.
- The order keeps who made the change and when. A status changes at most once, so that is its whole
  history.
- A cancellation returns the pairs to the stock and one use of the promo code, in the same
  transaction, once. A size that the catalog no longer has gets nothing back.
- Every change queues a letter to the email of the order: the number, the new status and the link to
  the order. If it cannot be queued, the status does not change.

## Email confirmation

`confirmEmail` confirms only the account that is signed in.

| Caller                       | Answer                                    |
| ---------------------------- | ----------------------------------------- |
| signed in to the link's user | `true`                                    |
| guest                        | `UNAUTHORIZED`                            |
| signed in to another account | `VALIDATION_FAILED` with `token: INVALID` |

A refused call does not use up the link. The storefront asks the person to sign in and sends the
link again.
