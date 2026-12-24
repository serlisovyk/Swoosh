# Deletion of an account (MY-926)

Spec: `ai/superpowers/specs/2026-12-24-account-deletion-design.md`.

## Approach

A new module `account`: the operation needs `users`, `cart`, `orders` and `reviews`, and `auth`
cannot depend on `reviews`, which depends on `orders` and so on `auth`. Atrium keeps it in a module
`account` too. The database removes the rows: every foreign key to `users` cascades or is set to
null. No migration.

The password is checked as in `changePassword`: verified outside the transaction, its hash compared
under the lock. One transaction, locks in this order:

1. the own cart, as a checkout takes it first;
2. the own orders: a refund saves an order twice, the second time the database locks its buyer, so
   the deletion must not hold the account while it waits for an order;
3. the administrators, as a change of a role does, then the own row `for update`, which stops new
   orders and reviews of the account;
4. the own reviews, then their photos are released by the code that removes a review;
5. delete the user.

Files sent but never used need no code: without an owner they are still unused, and the daily
cleanup removes them.

## Steps

1. `users`: `isOnlyAdmin` out of `changeRole`.
2. `account`: the mutation for password, cart, last administrator, cookie; `users`, `cart` and
   `auth` give what it needs.
3. `reviews`: release the photos of an author.
4. Docs: map, the spec of review photos.

## Tests

`modules/account/tests/`: `account-deletion.integration.spec.ts` for the operation, its refusals,
orders and the new account, races with a checkout and a second administrator;
`account-files.integration.spec.ts` for the storage and races with a saved review. Each race is seen
red without its lock.

By hand: register, review with a photo, order, delete, sign in, register again.
