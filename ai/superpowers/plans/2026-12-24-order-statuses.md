# Order Statuses Plan

**Goal:** buyers read their orders, the shop moves them on. Linear: MY-858. Behavior:
`ai/superpowers/specs/2026-12-24-order-statuses-design.md`.

## Choices

- **Ownership is read, not written:** `user_id = me`, or, with a confirmed email,
  `user_id is null and email = mine`. One condition in the repository. Attaching the orders to the
  user would need a write at the confirmation and another at the checkout of a guest, and the two at
  once could leave an order unattached for good. The price: every question «is it theirs» must use
  the condition, also the method of MY-859, and a future change of email must drop the confirmation.
- **History is two columns,** `status_changed_at` and `status_changed_by` (`null`: the shop itself).
  Both targets are final, so there is one change at most. A status that can be left would need a
  table.
- **Transitions** are one constant. The change is one
  `update … where id = ? and status in (sources)`: the row lock lets one of two calls through.
- **Cancellation** is one method, `cancel(orderId, changedBy, transaction)`, that says whether it
  cancelled: the move, the stock, the use of the code, the letter. MY-863 calls it with no author.
- **Locks:** the order, the sizes by id, the promo code. The order joins the rule of
  `ai/rules/api.md` after the cart.
- **The promo code is returned by id:** `orders.promo_code_id`, since the text of a code can be
  edited. No backfill: no shop with orders is deployed.
- **`confirmEmail`** keeps taking the token first and throws when its user is not the caller: the
  rollback keeps the link.

## Database

One migration of `orders`: `promo_code_id` (FK to `promo_codes`), `status_changed_at`,
`status_changed_by` (FK to `users`, `set null`), indexes on `email`, `status` and both foreign keys.

## Files

- `modules/orders`: the files of the module; transitions in `constants`, the details types in
  `types`; imports `PromoCodesModule`.
- `modules/products`: the service returns stock under the lock and skips removed sizes; it gives the
  slugs of the products on sale by id.
- `modules/promo-codes`: the service takes a use back.
- `modules/cart`: the taken cart carries the id of its code.
- `modules/auth`: `confirmEmail` takes the current user.
- `toContainsPattern` moves from `modules/users` to `shared/utils`: it gets a second user.
- `common/email`: `sendOrderStatus` and `templates/order-status`.
- `schema.graphql`, the migration, `ai/map.md`, `ai/rules/api.md`.

## Order

1. Confirmation only by the account itself.
2. Tables and migration; checkout saves the id of the code.
3. The buyer's list and order, the order by token.
4. The admin list and order.
5. Status change and cancellation.
6. The letter.
7. Schema, map, rules.

## Tests

Unit: the template, the transitions. On the test database, through GraphQL: a guest, another account
and the right one at `confirmEmail`, the link alive after a refusal; guest orders before and after
the confirmation and the registration; the same `NOT_FOUND` for a foreign and a missing order; the
token; filters, search and pages; who may call what; every transition; stock and code use returned
once by two cancellations at once, also against a completion; a removed size; a rollback when the
letter can not be queued.

## Check by hand

The built API on its own database: register, confirm as a guest and signed in, order as a guest,
read the lists and the link, complete and cancel, open the letters from `.emails`.
