# Order Note Plan

**Goal:** a note of the staff on an order, and one order for a guest. Linear: MY-981. Behavior:
`ai/superpowers/specs/2026-12-27-order-page-design.md`, "The note", "The API" and "Tests".

## Shape

- `orders` gets `note` and `note_version`, by a migration of drizzle-kit. `STAFF_NOTE_MAX_LENGTH`
  goes to `@swoosh/shared`.
- `OrderNoteInput`: `note` by `@TextField(..., { isOptional: true })` and `version`. As the main
  picture of an article, `null` removes the note and a note left out keeps it. Only spaces are
  `REQUIRED`, as for every text field.
- `OrderNoteService` saves with one `UPDATE` that names the version, then tells why nothing was
  saved: no order, or another version.
- The rows that `toOrder` and `toOrderDetails` spread lose `note` and `noteVersion`; only `findById`
  puts them on `AdminOrder`.
- `guestOrder` is `toGuestOrder` of one order, 30 calls a minute, as `guestOrders`.
- A failed query carries its parameters in its message, so `formatError` logs the query and its
  cause.
- The privacy page gets the words about the note.

## Files

`apps/api/src/modules/sales/orders`, `apps/api/src/common/errors`, `apps/api/drizzle`,
`apps/api/schema.graphql` by `pnpm schema:write`, `packages/shared/src`,
`apps/web/src/features/privacy`.

## Tests

- `tests/integration/sales/orders/order-note.integration.spec.ts`: saved, changed, removed, left
  out; an old version, two calls at once; refused input, roles and ids; no answer of another type
  holds the note.
- `tests/integration/sales/orders/order-guest-one.integration.spec.ts`: `guestOrder`, every field.
- `tests/unit/sales/orders/orders.utils.spec.ts`: the other types get no note.
- `tests/unit/common/errors`: the log of a failed query has no parameter.

## Check

The commands of "Checks" in `AGENTS.md`, and requests by hand on a running API.
