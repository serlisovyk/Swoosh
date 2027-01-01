# Plan: a log without personal data (MY-1076)

There is no spec: a client of the API sees nothing new. What changes is the log of the server and
three failures inside.

## The log

`DrizzleQueryError` ends its message, and so its stack, with the values of the query. Only
`formatError` of GraphQL leaves them out. Jobs, letters that were not queued, photos, payment checks
and plain HTTP give the error to the logger as it is.

- `toLoggedError` in `common/logger` writes `Failed query: <query>` in place of such a message, in
  the stack too, at any depth of `cause`. The cause of PostgreSQL keeps its name, message and stack;
  its `detail`, which may name a value, is dropped already.
- pg-boss reports its own failure as a plain object with every field of the error of PostgreSQL, so
  `JobsService` logs only its stack.
- `formatError` gives the error to the logger whole: its own branch for the query goes, and the log
  gains the cause of every other error.

## Payments and the queue

- `StripeService.call` becomes `async`: without keys it threw before there was a promise, so
  `PaymentsService.giveUp` did not run and the reserved payment stayed open.
- `hasFailedRefund` in `payments.utils.ts` counts a failed and a canceled refund. `toRefundStatus`
  and the log of rejected money both ask it.
- `JobsService` calls `updateQueue` after `createQueue`, which leaves an existing queue as it is. A
  limit of the delay that left the definition is cleared with `null`.

## Order of work

1. `docs:` this plan.
2. `fix:` the log; the payment without keys; the canceled refund; the queue. A commit each, with its
   test.
3. `docs:` the rule about the logger.

## Check

- Unit: the logger, `formatError`, a controller that fails on a query, `StripeService` without keys.
- Integration: a payment without keys, a canceled refund of rejected money, a queue whose retries
  changed between two starts.
- `pnpm verify`, `pnpm test:integration`.
