# The journal of the staff is written by the services, in the transaction of the change

Date: 2026-12-29 · Status: accepted, built

## Context

With several people in the shop the owner has to see who changed an order or a product, and what the
value was before. The shop changes orders by itself too: by a job and by events of Stripe.

## Decision

- The service of a change calls `JournalService.add` inside its transaction: both are saved or
  neither.
- One entry to an action, its changes as a `jsonb` list of fields with the values as text.
- Free text that may name a buyer is not copied: the note and the cancellation reason are facts.
- An entry keeps the name and the role of its author, without a foreign key, so a removed account
  changes nothing. Entries are kept without a time limit.

Rejected:

- Triggers of the database: the author would have to be handed to it with every transaction, and the
  rules of what to record would move into SQL.
- An interceptor of mutations: it runs outside the transaction, has no old value and misses jobs and
  Stripe.
- A row or a column to each changed field: more rows or a migration for every field, for a search by
  value that nobody asked for.

## Consequences

- A new change can forget the journal: it is a rule of the API, and its test reads the entry.
- A journal that can not be written fails the change.
- Values have no types in the database: the reader formats them by the field.
