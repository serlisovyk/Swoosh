# Notifications of the staff (MY-996, MY-997)

Date: 2026-12-29 · Status: approved

Stage 11 of the [admin panel](2026-12-27-admin-panel-design.md). MY-996 is the API, described here
in full; MY-997 is the bell of the panel, its details are in the task and get a spec of their own.
**[author]** marks a decision of the author, **[proposed]** a choice of this document.

## Intent

The bot tells about an order in one Telegram chat. The rest of the staff learn of it when they open
the list. The panel gets a bell with what happened and what this person has not seen yet.

## Not doing

Letters and push messages, a choice of events, WebSocket: the panel asks once a minute. The bot
stays as it is. The demo data and other scripts make no events. Extra money that the shop did not
take and Stripe could not return stays in the log of the API, as today: no order shows it.

## Events

| Event                   | When                                            | Named by                |
| ----------------------- | ----------------------------------------------- | ----------------------- |
| `ORDER_PLACED`          | An order is placed, paid or not                 | the number of the order |
| `INDIVIDUAL_ORDER_SENT` | A request for an individual order is sent       | nothing                 |
| `CONTACT_REQUEST_SENT`  | A message of the contact form is sent           | nothing                 |
| `REVIEW_PENDING`        | A review is written, or a checked one is edited | the product             |
| `REFUND_FAILED`         | The payment of an order becomes `REFUND_FAILED` | the number of the order |

- An order counts once it is placed, as in the bot and in the list of orders: an unpaid one is there
  too. **[proposed]** The other way, to wait for the payment, leaves out orders that nobody paid
  for, but tells of an online order later and needs a second rule for the rest.
- An edit of a review that still waits for a check makes no second event. **[proposed]**
- A refund that fails, is tried again and fails again makes two events: both need a person.
- An event is written in the transaction of what it tells about: both or neither. A repeated order
  or a repeated job changes nothing, so it makes no event either.
- An event holds its kind, the id and the name from the table. No name, email, phone or text of a
  buyer.

## Read and unread

Each person has their own. **[author]** An event is unread until this person marks it.

- Table `notifications`: `id` that grows, `created_at`, `event`, `subject_id`, `subject_name` or
  null.
- Table `notification_reads`: the event and the person. It goes with either of them.

Not picked: one mark "read up to here" for each person. It is one row instead of many, but a single
event can not be marked with it, and the task asks for that.

## How long they live

- 30 days, read or not; a job removes the older ones every night. **[proposed]** What happened is
  still in its section; the bell is for the recent.
- A new person of the staff sees the events of these 30 days as unread and can mark them all at
  once. **[proposed]** The shop does not keep when a person joined the staff, and hiding old events
  would need it.
- A deleted request takes its events with it, so they do not lead to "not found". An event of a
  review leads to the list of reviews, which is always there.

## The API

For managers and administrators; a buyer gets `FORBIDDEN`, a guest `UNAUTHORIZED`.

| Operation                        | What it does                                                                        |
| -------------------------------- | ----------------------------------------------------------------------------------- |
| `notifications(input)`           | A page of events, the newest first, each with `isRead`                              |
| `unreadNotificationCount`        | How many are unread, counted to 100: the bell shows "99+" after that                |
| `markNotificationRead(id)`       | `true`, also when it is read already or no longer there                             |
| `markAllNotificationsRead(upTo)` | Marks everything up to this event: what came after the list was opened stays unread |

- The count is one query, stopped at a hundred, since every open tab asks it once a minute.
- Every event of today belongs to a section open to both roles, so there is no filter by role. The
  first event of a closed section brings it. **[proposed]**

## Where it lives

A module `modules/platform/notifications` beside the journal. Orders, payments, forms and reviews
call it where they already call the bot. One migration.

## Tests

Integration tests: each source makes one event and none when its transaction fails; a mark of one
person leaves the count of another; the answer to a buyer and a guest; the nightly removal; the
answer of `notifications` has no data of the buyer.
