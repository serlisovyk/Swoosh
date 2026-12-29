# Journal of the staff (MY-990)

Date: 2026-12-29 · Status: approved

The first task of stage 8 of the [admin panel](2026-12-27-admin-panel-design.md). Its reader is the
journal page of the panel (MY-991). **[author]** marks a decision of the author. **[proposed]** was
Claude's call; the author confirmed it by approving this document.

## Intent

With several people in the shop the owner has to see who canceled an order or changed a price. Today
only the author of the last status of an order is kept.

## Not doing

- An undo from the journal. Sign-ins, sign-outs and views.
- The page (MY-991). A guest request: guests do not see the journal.
- Entries for what happened before the journal.
- Stock that a purchase takes or a cancellation returns: the order tells it.
- Actions of buyers, their payment included.
- Removal of old entries: they are kept without a time limit. **[author]**

## One entry

The table `journal_entries` of a new module, `modules/platform/journal`.

| Column         | What is in it                                                             |
| -------------- | ------------------------------------------------------------------------- |
| `id`           | A number that grows; it is also the order of the list                     |
| `created_at`   | When                                                                      |
| `section`      | `ORDERS` or `PRODUCTS`                                                    |
| `action`       | See below                                                                 |
| `subject_id`   | The id of the order or the product                                        |
| `subject_name` | The number of the order, or the name of the product at that time          |
| `author_id`    | Who did it; null for the shop itself. No foreign key                      |
| `author_name`  | The name at that time, the email when there is no name; null for the shop |
| `author_role`  | The role at that time; null for the shop                                  |
| `changes`      | A `jsonb` list of `{ field, detail, before, after }`                      |

- `before` and `after` are text: a code (`CANCELLED`), whole cents (`13900`), `true`, a name. The
  panel formats them by `field`.
- Both are null when only the fact is kept. **[proposed]** null on one side means there was nothing
  before or is nothing now.
- `detail` says which part of the subject changed, today only the size of a stock: `White, 42.5`.

## Actions

| Action                  | Field, with an example of before and after                       |
| ----------------------- | ---------------------------------------------------------------- |
| `ORDER_STATUS_CHANGED`  | `STATUS`: `PROCESSING` → `CANCELLED`                             |
|                         | `CANCELLATION_REASON`, only when one is given: fact only         |
| `ORDER_PAYMENT_CHANGED` | `PAYMENT_STATUS`: `PAID` → `REFUNDING`                           |
| `ORDER_NOTE_CHANGED`    | `NOTE`: fact only                                                |
| `PRODUCT_CREATED`       | `PRICE`: null → `13900`; `OLD_PRICE` when there is one           |
| `PRODUCT_CHANGED`       | `PRICE`: `13900` → `11900`; `IS_WITHDRAWN`: `false` → `true`     |
|                         | `CATEGORY`: `Running` → `Basketball`; `DESCRIPTION`: fact only   |
| `PRODUCT_STOCK_CHANGED` | `STOCK`, detail `White, 42.5`: `3` → `5`; one entry to a product |

- `PRODUCT_CHANGED` has a change for each field that differs: `NAME`, `SLUG`, `PRICE`, `OLD_PRICE`,
  `MATERIAL`, `GENDER`, `COUNTRY`, `RELEASE_YEAR`, `CATEGORY`, `IS_HIT`, `IS_NEW`, `IS_WITHDRAWN`
  with both values; `DESCRIPTION`, `COLORS`, `PHOTOS` as a fact. **[author]**
- The note and the reason are free text and may name the buyer, so neither is copied. The order
  keeps both; a reason never changes after the cancellation and an order is never removed, so
  nothing about it is lost. **[author]**
- `ORDER_PAYMENT_CHANGED` is written when the status becomes `REFUNDING`, `REFUNDED` or
  `REFUND_FAILED`, not `PAID`: the money of a buyer is no action of the shop. **[author]**
- A refund of an unfinished order writes two entries: the payment and the status.
- A change without a difference writes nothing: the same note saved again, a product saved as it
  was, a stock change of 0, a refund asked again while it runs. The answers stay as today.

## The shop and a person

An entry with no `author_id` is of the shop:

- an unpaid order canceled by the job;
- a refund that Stripe settles or fails, also one made in its dashboard;
- money returned because it came for a canceled order.

The demo data and other scripts write no entries. **[author]**

## A removed account

The entries stay as they are, with the id, the name and the role of the time, so they read the same
and the filter by this person still works. That is why `author_id` has no foreign key. **[author]**

## Queries

`journal(input)`, newest first:

| In          | What it does                                       |
| ----------- | -------------------------------------------------- |
| `page`      | From 1, as every list                              |
| `pageSize`  | 20 by default, 100 at most                         |
| `section`   | Only this section; null for all                    |
| `authorId`  | Only this person; null for all                     |
| `subjectId` | Only this order or product, for the history of one |

The answer is `total` and `items`: `id`, `createdAt`, `section`, `action`, `subjectId`,
`subjectName`, `author { id name role }` (null for the shop) and `changes`.

`journalAuthors` gives the people who have an entry, for the filter of the page: a manager can not
read the list of users. **[author]**

## Who reads what

| Who     | `journal` and `journalAuthors`         |
| ------- | -------------------------------------- |
| admin   | everything                             |
| manager | the section `ORDERS` only **[author]** |
| buyer   | `FORBIDDEN`                            |
| guest   | `UNAUTHORIZED`                         |

A manager who asks for `PRODUCTS`, or for a product, gets an empty page. The sections of a role are
one constant, so opening the products to managers is one line.

## Writing and errors

- The service of the change calls `JournalService.add` inside the transaction of the change: both
  are saved or neither. **[proposed]**
- A journal that can not be written fails the change. A Stripe event is then sent again and a job
  runs again, as after any failure.
- Errors of a change stay as they are, and a refused change writes nothing.
- A wrong id or page in the query is `VALIDATION_FAILED`.

## Later sections

A section adds its value of `section`, its actions and fields to the enums (with a migration), its
roles to the constant of sections, and calls `add` in its own transaction. The table and the query
do not change.

## Approaches

**Old and new values.**

- _A `jsonb` list of changes._ Picked: one row to an action, a new field needs no column.
- _A row to a changed field, with `before` and `after` columns._ Typed and searchable by field,
  which nobody asked; a product saved once becomes several rows, and a page no longer counts
  actions.
- _A column to each value, such as `old_price`, `new_price`._ A migration with every new field, and
  most columns are empty.

**How an entry is written.**

- _A call in the service._ Picked: it sees the author, the old and the new value and the
  transaction, also in jobs and Stripe events. The price: a new change can forget it, so it becomes
  a rule of the API.
- _Triggers of the database._ Nothing is forgotten, but the author has to be handed to the database
  with every transaction, and the rules of what to record move into SQL.
- _An interceptor of mutations._ It runs outside the transaction, has no old value and misses jobs
  and Stripe.
