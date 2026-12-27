# Queries, locks and limits of the API (MY-972)

Small fixes in `apps/api`. What an API client gets stays the same, except for item 5.

## Order

1. `JobsService.addMany(name, items, transaction)` over `insert` of pg-boss, which builds a job by
   the same SQL as `send`: the retries come from the queue. `PhotosService.exchangeFiles` adds the
   jobs of all photos with it. `LocalJobsService` of the demo data gets the same method.
2. `ReviewPhotosService.discard(reviewIds, authorId, transaction)`: one read, one release of the
   files, one delete for all reviews of a deleted account.
3. The user is locked before the one-time token. `confirmEmail` knows the user; `resetPassword`
   reads the owner of the token without a lock, locks the user, then takes the token with the same
   conditions as now, so a token that was used meanwhile is refused.
4. The index `orders_created_at_index` on `(created_at, id)` and its migration.
5. `sizes` of the catalog filter lie between `SIZE_MIN` and `SIZE_MAX`. The storefront drops other
   sizes from its address already.
6. `describeError` in `src/scripts` for the three commands. One `findByRequest` of the orders, with
   an optional transaction. The logger censors only keys that the API has.
7. The order of locks in `ai/rules/api.md`.

Not done: a maximum of `version` in the moderation of reviews. `Int` of GraphQL refuses anything
above the `integer` of PostgreSQL before the input is checked, and a test covers it.

## Checks

Tests first. For item 3 a password reset and an email confirmation each meet the deletion of the
account while the table of users is locked: with the old order the two end in a deadlock. Items 2
and 6 keep behavior, so their tests are proven by breaking the code. Then `pnpm verify` and
`pnpm test:integration`.
