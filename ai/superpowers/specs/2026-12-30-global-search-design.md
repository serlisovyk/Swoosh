# Search across the sections of the panel (MY-1006)

Date: 2026-12-30 · Status: approved

Stage 15 of the [admin panel](2026-12-27-admin-panel-design.md): what a client of `/graphql` gets.
The window with Ctrl+K is MY-1007. **[author]** marks a decision of the author, **[proposed]** a
choice of this document.

## Intent

A buyer calls and gives a name or a number. The member of the staff does not know whether it is an
order or a request, and finds it with one question instead of four.

## Not doing

A search server, one ranking across sections, a history of searches, commands.

## The queries

| Operation           | Who                    | Groups                                                      |
| ------------------- | ---------------------- | ----------------------------------------------------------- |
| `adminSearch(text)` | manager, administrator | `orders`, `individualOrders`, `contactRequests`, `products` |
| `guestSearch(text)` | anyone                 | `orders`, `products`                                        |

- A group is the first page of the list of its section: the first 5 and `total`, so the window can
  offer "All 37 orders". **[proposed]**
- It is found by the code of that list and has its types. A group can not find something else than
  its section does, and `guestSearch` has no field for personal data at all.
- `products` is `null` for a manager: the section is closed to them. An empty group means that
  nothing was found.
- A new section is one more field and one more line in the service.

### Approaches

- _A field for each group._ Picked. The window asks for what it shows, and every type exists
  already.
- _One list of `{ kind, title, detail }`._ The window would draw any group without knowing it, but
  the API would have to write the texts of the panel, statuses and dates included.
- _No new query, four requests from the window._ No work in the API. But the window would know who
  may see what, and each letter would cost four requests.

## What finds what

| Group              | By                                                    | Order         |
| ------------------ | ----------------------------------------------------- | ------------- |
| `orders`           | the whole number; a part of the name, email or phone  | newest first  |
| `individualOrders` | a part of the name, email or phone; spam is left out  | newest first  |
| `contactRequests`  | a part of the name or email; spam is left out         | newest first  |
| `products`         | a name, a typo may be forgiven; drafts, withdrawn too | closest first |

A guest finds an order by its whole number only. Any other text gives them an empty group without a
query to the database.

A phone is stored as digits, so `+1 555` with a space finds nothing, as in the lists today.

## Limits

- `text`: trimmed, from 2 to 100 characters. A shorter one is `text: TOO_SHORT`, an empty one or one
  of spaces only `text: REQUIRED`, a longer one `text: TOO_LONG`, each without a query to the
  database. Two, because there are names as short. **[proposed]**
- The staff: the general 60 a minute, a count of its own for this query. A guest: 30 a minute, as
  for their orders. The window waits for a pause in typing. **[proposed]**
- The groups are searched at the same time. If one fails, the whole answer fails, and the window
  offers to repeat. **[proposed]**
- With 100 000 orders the answer takes at most 300 ms on the machine of a developer. It is measured
  before the hand-over. If it takes longer, the slow group gets an index in a migration.
  **[proposed]**

## Errors

`UNAUTHORIZED` for a guest and `FORBIDDEN` for a buyer who ask `adminSearch`; `VALIDATION_FAILED`
with `text`; the usual refusal above the limit of requests.

## Where it lives

A new module `apps/api/src/modules/search`, which uses the services of the sections and has no
repository of its own.

## Tests

Integration tests: a number finds its order, a name finds an order and both kinds of requests, a
name of a product finds the product; `total` above five; spam is not found; a manager gets `null`
for products; a guest finds an order by number and nothing by a name or an email, and their answer
holds no personal data; a text of one character, of spaces only and of 101.
