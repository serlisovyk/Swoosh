# Deletion of an account

MY-926. What a client of `/graphql` gets. It adds one operation to
[accounts](2026-12-23-auth-design.md).

| Operation              | Who    | Answer | Limit of its own |
| ---------------------- | ------ | ------ | ---------------- |
| `deleteAccount(input)` | signed | `true` | 5 in 5 minutes   |

`input` is `{ currentPassword }`, the password of the signed-in account. It needs no captcha and no
confirmed email. It cannot be undone.

## What goes

- The account with its name, phone, address, sessions, links by email, cart and favorites.
- Every session ends, on other devices too, and the cookie of this one is removed.
- Its reviews and their photos. A rating of a product counts them no more.
- The photos leave the storage: the sizes right away, an original that was still there and every
  file that was sent but never put into a review with the daily cleanup, within two days.

## What stays

- Orders, with their contacts, lines, sums, statuses and payment. They belong to no account any
  more; the admin panel shows them as before, and stock and promo codes do not change.
- An order in process and a refund on the way go on. Their letters come, and the link of a letter
  opens the order.
- A status changed by a deleted manager or administrator stays, without its author.
- A newsletter subscription, contact requests and requests for a pair are not part of the account.
- Letters in the queue of pg-boss hold the email. One that was sent or given up stays there for 7
  days, and up to a day more until the daily sweep of the queue; one never taken, for 14 days.

## A new account on the same email

The email is free at once. The new account sees no old order until its email is confirmed, then it
sees every order with this email, those of the deleted account included. An order that the deleted
account placed with another email stays reachable by its link only.

## Errors

A refusal changes nothing.

| Case                          | Answer                                                 |
| ----------------------------- | ------------------------------------------------------ |
| Not signed in                 | `UNAUTHORIZED`                                         |
| A wrong password              | `VALIDATION_FAILED`, `currentPassword: INVALID`        |
| An empty password             | `VALIDATION_FAILED`, `currentPassword: REQUIRED`       |
| More than 128 characters      | `VALIDATION_FAILED`, `currentPassword: TOO_LONG`       |
| The only administrator        | `CONFLICT`, `The last administrator keeps the account` |
| A sixth call within 5 minutes | `TOO_MANY_REQUESTS` with `retryAfter`                  |

## At the same moment

- An order being made: it is made and then stays without the account, or it is refused with
  `cart: REQUIRED`.
- A review being saved: it is saved first and removed with the account, or it is not saved. Then the
  answer is `UNAUTHORIZED`, or `INTERNAL` when the account disappears while the review is written.
- A refund being started: it starts first, the deletion waits for it.
- Two administrators deleting themselves: one of them is refused.
