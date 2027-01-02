# API: data

For `apps/api`: the database, files and the journal. Everything else is in [api.md](api.md).

## Database

- The schema changes only through a migration in git. A merged migration is never edited.
- A migration suits the earlier version of the API too: that one works while it is applied, and
  comes back when a deploy fails. A column or a table is removed one release after the code left it.
- A table lies in `<name>.tables.ts` of its module. For a foreign key it imports the other table by
  its file through `@/`, not by the index of the module, which `drizzle-kit` can not load.
  `pnpm db:generate` writes the migration; the placeholder comment of a `--custom` one is removed.
- Drizzle queries are written only in repositories, through `DatabaseService`, and always with
  `await`: without it a query does not run.
- The row that an insert returns is taken with `requireInsertedRow(rows, 'order')` of
  `common/database`.
- No query in a loop. Every list has a maximum size. A foreign key and a frequent filter have an
  index. Writes that belong together share one transaction.
- A list reads each relation with one query by the ids of its page, another module's by its service,
  except for the rating, see [Layers](api.md#layers).
- Inside a transaction every query goes through it: a second connection of the pool may not come.
- A transaction that locks several things takes them in one order: the cart, the order, its payment,
  the sizes by id, the promo code, the user or the email of a new account, the one-time token or the
  invitation of the staff.
- Money is whole cents, an `integer` everywhere. A discount is computed, not stored; an order keeps
  what its promo code took off, as a `bigint`.

## Files

- A record keeps the id of a file, never its address. The service that saves it takes the file with
  `UploadsService.markUsed` inside the same transaction, and gives it back with `markUnused`: a file
  that is not taken is removed after a day.
- A file that a user sends is private: `createUpload` takes its owner, `markUsed` gives it to that
  owner only, and it is read by a signed link, never by a public address.

## Journal

- A change of the staff or of the shop writes to the journal with `JournalService`, inside the
  transaction of the change. A change without a difference writes nothing.
- An entry holds no free text that may name a buyer: only the fact that it changed. A request is
  named by when it was sent, never by its sender, a subscriber of the newsletter by when the address
  was left, and a review by its product.
- A new section or action gets its values in `journal.enums.ts`, `journal.constants.ts` and a
  migration.
- A script writes no entries: the test shop puts `MutedJournalService` in place of the service.
