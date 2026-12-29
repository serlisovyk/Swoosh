# Requests of the forms (MY-992)

Date: 2026-12-29 · Status: approved

Stage 9, "Leads", of the [admin panel](2026-12-27-admin-panel-design.md): the API (MY-992) and what
the page of the panel (MY-993) needs from it. A **request** here is a request for an individual
order or a message of the contact form. **[author]** marks a decision of the author. **[proposed]**
was Claude's call; the author confirmed it by approving this document.

## Intent

Requests reach the mail of the manager and get lost there. The staff have to see which are new, who
is being worked on and what is closed.

## Not doing

- An answer by letter from the panel. Making an order from a request.
- Who is assigned to a request, a history of notes, attachments.
- A change of what the sender wrote. Removal by age, merging of repeated requests.
- A phone in the contact form. Contact messages in the bot.
- A change of the storefront, of its forms or of their letters.

## Statuses

`NEW`, `IN_PROGRESS`, `CONTACTED`, `COMPLETED`, `SPAM`, `ARCHIVED`, the same for both kinds.
**[author]** A message gets `NEW` when it is sent, the existing ones in the migration. **[author]**

- One value set, `RequestStatus`, replaces `IndividualOrderStatus`, in GraphQL and in the database;
  `RequestStatusInput` replaces `IndividualOrderStatusInput`. The names of the operations stay. The
  front ends use none of the renamed types: the storefront only sends the forms. **[author]**
- Any status may change to any other, as today. A status sends nothing and can not do harm, and a
  wrong press is taken back by another. Of two changes at once the last one wins. **[proposed]**

## The page of the panel

One item "Leads" in the menu with two tabs that have addresses of their own: custom orders and
messages. **[author]** The kinds have different fields and their own pages of 20, so they are two
lists, not one.

- A list shows the date, the name, the contacts, the start of the text and the status. It has a
  search, the statuses with their counts, and pages. Newest first, without other sorting.
- A request opens on its own page: the whole text, the contacts as links, the status, the note, the
  history from the journal, "Delete" with a confirmation that says it can not be undone.
- A note that could not be saved stays in the field.
- A guest sees "Hidden" for the name, the contacts, the text and the note, and can change nothing. A
  row opens nothing for a guest: apart from the date and the status, the page of a request would
  only say "Hidden". **[author]**

## Lists

`individualOrders(input)` and `contactRequests(input)` keep their access and get:

| In         | What it does                                                      |
| ---------- | ----------------------------------------------------------------- |
| `page`     | From 1, as every list                                             |
| `pageSize` | 20 by default, 100 at most                                        |
| `status`   | Only this status; without it every one except `SPAM` **[author]** |
| `search`   | A part of the name or email, of a custom order also of the phone  |

- `search` is trimmed, up to 254 characters; empty or null finds everything. Letter case does not
  matter, `%` and `_` are plain characters. A message has no phone, and its text is not searched:
  the contact form stays as it is. **[author]**
- The answer is `total`, `items` and `statusCounts`: every status, `SPAM` too, with how many
  requests have it under the search. The chosen status does not narrow the counts. `total` and the
  pages follow the same filter as `items`.

## One request

`individualOrder(id)` and `contactRequest(id)`. A list and a single request give one type: what a
kind has today plus `status`, `note` (null when none) and `noteVersion`. **[proposed]** Who changed
what is read from `journal(subjectId)`.

## Changes

| Mutation                                 | Answer      |
| ---------------------------------------- | ----------- |
| `changeIndividualOrderStatus(id, input)` | the request |
| `changeContactRequestStatus(id, input)`  | the request |
| `changeIndividualOrderNote(id, input)`   | the request |
| `changeContactRequestNote(id, input)`    | the request |
| `deleteIndividualOrder(id)`              | `true`      |
| `deleteContactRequest(id)`               | `true`      |

A note works as the note of an order: `RequestNoteInput { note, version }`, plain text up to 1000
characters, null removes it, left out keeps it. A version that is not the current one is refused
with `CHANGED` on `version`, so the second of two people reads what the first wrote. Every save
grows the version. A status has no version.

## Who reads and changes what

| Who            | Lists and one request of the staff, all changes | Guest queries |
| -------------- | ----------------------------------------------- | ------------- |
| manager, admin | yes                                             | yes           |
| buyer          | `FORBIDDEN`                                     | yes           |
| guest          | `UNAUTHORIZED`                                  | yes           |

A buyer has no query of their own requests: a request is not tied to an account.

## The guest

`guestIndividualOrders(input)` and `guestContactRequests(input)`, open to anyone, 30 calls a minute,
as those of orders. A guest gets the lists only, there is no query of one request. **[author]**

```graphql
type GuestRequest {
  id: ID!
  createdAt: DateTime!
  status: RequestStatus!
}
```

- A page is `total`, `statusCounts` and `items` of this type. The input is `page`, `pageSize` and
  `status`, as above. No search: it would tell whether a person wrote to the shop.
- The type has no name, email, phone, text or note, nor `noteVersion`, so none can be sent by
  mistake. The kind of a request is told by the query that gave it. **[author]**

## Journal

A new section, `REQUESTS`, which managers see too. **[author]** The action names the kind, so the
page knows where an entry leads.

| Action                                                              | Changes                        |
| ------------------------------------------------------------------- | ------------------------------ |
| `INDIVIDUAL_ORDER_STATUS_CHANGED`, `CONTACT_REQUEST_STATUS_CHANGED` | `STATUS`: `NEW` → `CONTACTED`  |
| `INDIVIDUAL_ORDER_NOTE_CHANGED`, `CONTACT_REQUEST_NOTE_CHANGED`     | `NOTE`: fact only **[author]** |
| `INDIVIDUAL_ORDER_DELETED`, `CONTACT_REQUEST_DELETED` **[author]**  | none                           |

- `subjectName` is when the request was sent, `2026-12-27 14:05 UTC`. It names nobody, stays
  readable after the request is deleted, and needs no new column. **[author]**
- A change without a difference writes nothing. A new request writes nothing: the staff did not do
  it.
- A change and its entry are saved together or not at all.

## Removal of personal data

Deleting a request removes its row: the name, the contacts, the text and the note. It is how the
shop answers a person who asks to be forgotten; the search by email finds what they sent. The
journal holds nothing of them. Outside the reach of the button: the letter in the mail of the
manager and at the mail service, the job of the letter for up to a week, and copies of the database
once they are made. Requests are kept until the staff delete them, as the privacy page says. Spam is
a status, not a removal.

The privacy page does not yet say that a note may be added to a request, nor that visitors of the
panel see when requests were sent and how far they are. MY-993 adds both lines. **[author]**

## The migrations

They only add and rename:

- the type `individual_order_status` is renamed to `request_status`; the rows are not touched;
- `contact_requests` gets `status`, `NEW` by default, so existing messages have it, with an index;
- both tables get `note` and `note_version`, 1 by default;
- `journal_section` and `journal_action` get their values.

The API that runs while they are applied keeps working: it names none of what is renamed, and the
new columns have defaults or may be null. An earlier image also works on the new database.

## Errors

| Case                                      | Answer                                      |
| ----------------------------------------- | ------------------------------------------- |
| No request with this id                   | `NOT_FOUND`                                 |
| An id that is not a UUID, a wrong status  | `BAD_REQUEST`                               |
| A wrong page or a long search             | `VALIDATION_FAILED` with the field          |
| A note that is empty or too long          | `VALIDATION_FAILED`: `REQUIRED`, `TOO_LONG` |
| A note saved by someone since it was read | `VALIDATION_FAILED`: `version` is `CHANGED` |
| Too many guest requests                   | `TOO_MANY_REQUESTS`                         |

A refused change writes nothing to the journal.

## Approaches

**Two kinds of requests.**

- _Two modules and tables, as now, with a folder of what they share._ Picked: the fields differ and
  no data moves.
- _One table with a kind._ One list would be easier, but the rows move, the phone becomes optional
  and both forms are rewritten under their running API.

**The statuses.**

- _One value set for both._ Picked: the author chose the same six, the panel has one list of them.
- _Two equal sets._ Kinds could differ later, which nobody plans; until then every status is written
  twice.

## Tests

Integration tests of both kinds: each role, search, the filter and the counts, one request, status,
note and its version, deletion, every journal entry and none without a difference. One reads the
whole answers of the guest queries and finds no name, email, phone, text or note. The tests of the
forms and letters stay as they are: the storefront sees no change.
