# Notifications of the staff: the API (MY-996)

Spec:
[`../specs/2026-12-29-staff-notifications-design.md`](../specs/2026-12-29-staff-notifications-design.md).
The bell of the panel is MY-997.

## Module

`apps/api/src/modules/platform/notifications`, global, beside the journal: module, resolver,
service, repository, tables, enums, models, input, constants, types, index.

- `notifications`: `id` (identity), `created_at`, `event`, `subject_id`, `subject_name` or null; an
  index on `subject_id` for the removal with a request.
- `notification_reads`: key `(user_id, notification_id)`, both with a cascade; an index on
  `notification_id`. The person leads the key, since every query asks for one person.
- The ids of events are `Int` in GraphQL, not `ID`: they are numbers that `upTo` compares, and the
  range of `Int` is the range of the column, so no check of our own is needed.
- Marking is one `insert ... select ... for key share on conflict do nothing`: an event that is
  being removed at that moment is waited for and skipped, with no error of the foreign key.
- The count is `count(*)` over a subquery of unread events with a limit of 100.
- The removal of events older than 30 days is a job at 03:00 UTC, as the other removals.

## Sources

Each calls `NotificationsService.add` inside its transaction, as the last write where it can.

- `OrdersService.checkOut`; `OrderPaymentService.changePaymentStatus` for a new `REFUND_FAILED`.
- `IndividualOrdersService` and `ContactRequestsService`: `create` (the insert returns the id) and
  `delete`, which removes the events of the request.
- `ReviewsService`: `create` and `update`. `lockOwn` returns the status under the lock; an edit of a
  pending review adds nothing.
- The demo data gets `MutedNotificationsService`.

## Order

1. The module with its tests: the migration, the schema and the reading API.
2. The sources, one commit each group, each with its tests.
3. Docs: `ai/map.md`, the table of designs in `apps/api/README.md`.

## Tests

`tests/integration/platform/notifications`: reading (roles, pages, marks of two people, the cap of
100, an event removed while it is marked, the nightly removal) and events (each source, a failed
transaction, two edits at once, no data of a buyer in the answer).

## Check

The checks of `AGENTS.md`; the requests by hand against a running API; `EXPLAIN ANALYZE` of the
count on some thousands of events.
