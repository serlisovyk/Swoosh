# Journal of the staff (MY-990): plan

Spec: [staff journal](../specs/2026-12-29-staff-journal-design.md). Test first, each commit with its
tests. No new library.

## Files

- New, `apps/api/src/modules/platform/journal/`: `journal.tables.ts`, `journal.enums.ts`,
  `journal.constants.ts` (sections of a role), `journal.types.ts`, `journal.input.ts`,
  `journal.models.ts`, `journal.repository.ts`, `journal.service.ts`, `journal.resolver.ts`,
  `journal.utils.ts` (the author of an entry), `journal.module.ts`, `index.ts`. `platform.module.ts`
  imports the module; it is global, so that the demo data can put `MutedJournalService` in its
  place, as it does for letters and Telegram: scripts write no entries.
- A migration by `pnpm db:generate`; `schema.graphql` by `pnpm schema:write`. Indexes: `section`,
  `subject_id` and `author_id`, each with `id`.
- Tests: `apps/api/tests/integration/platform/journal/`, helpers in
  `tests/support/utils/journal.utils.ts`.

## Commits

1. `feat: record changes of the status of an order`
   - The module, the table with every action and field, so that one migration makes it, `journal`
     with its page, filters and roles.
   - The seed of the demo orders hands the administrator, not their id, to `OrderStatusService`.
   - Where `changeOrderStatus` and `OrderStatusService` took the id of the author, they take the
     user. `move` locks the order by `lockById` first, for the old status, and calls `add`.
   - Tests: a move by a manager, a cancellation with a reason, the job for unpaid orders, a refused
     move leaves nothing, a failing `add` leaves the status, guest and buyer refused, filters.
2. `feat: record refunds of an order`
   - `OrderPaymentService.changePaymentStatus` takes the locked order in place of its id, and the
     author: from `RefundsService.startRefund` the user, from `RefundsService.apply` and
     `PaymentEventsService.accept` null.
   - Tests: a refund by the administrator, its outcome from Stripe, a failed one, no entry for a
     payment or a repeated request.
3. `feat: record changes of the note of an order`
   - `OrderNoteService.change` gets a transaction: `lockById`, the check of the version, `saveNote`,
     then `add` when the text differs.
   - Tests: written, changed, removed, saved unchanged, an old version.
4. `feat: record changes of products`
   - `ProductsService.create`, `update` and `changeStock` take the user, null from scripts. The
     records are in `ProductsJournalService`: `products.service.ts` is near the line limit. `update`
     reads the product (locked), its colors and photos before and after, and
     `products-journal.utils.ts` compares them. `CategoriesService.findByIds` takes the transaction.
   - A manager does not see these entries.
   - Tests: created, price, withdrawal, category, description, colors, photos, unchanged, a taken
     slug leaves nothing.
5. `feat: record changes of the stock`
   - `ProductsJournalService.recordStock` takes the old stock as the new one less the change, names
     the sizes by `findSizes` and writes one entry to a product with `JournalService.addMany`.
     `takeStock` stays silent.
   - Tests: two products at once, a change of 0, a refused change.
6. `feat: list the authors of the journal`
   - `journalAuthors`. Tests: each person once, the shop not among them, a person with no account
     stays, a manager sees authors of orders only.
7. `docs:` `ai/rules/api.md` (a change by the staff writes to the journal, in its transaction),
   `ai/map.md`, `ai/decisions/2026-12-29-staff-journal.md` and its line in the index.

## Check

`pnpm verify`; all integration tests through the script of the batch; by hand on `live_990` the API
on port 4190: a status, a note, a refusal, a price and a stock, then `journal` as administrator,
manager, buyer and guest.
