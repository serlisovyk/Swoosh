# Admin panel, stage 5: page of an order

Date: 2026-12-27 · Status: approved

Three tasks, in this order: MY-981 (API), MY-982 (page), MY-983 (print). The whole panel:
[its design](2026-12-27-admin-panel-design.md). Marks: **[author]** is a decision the author made on
2026-12-27, **[proposed]** was Claude's call; the author confirmed it by approving this document.

## Intent

The list shows who ordered and for how much. To pack an order the staff also needs every pair with
its size, the address and the phone, and a place to write down what was agreed by phone. A visitor
of the portfolio sees the same page without the buyer.

## Not doing

- A change of what was ordered. Complete, cancel and refund: stage 6.
- A thread of comments, mentions, files in a note.
- A mark in the list that an order has a note.
- Who wrote the note and what it said before: the journal, stage 8.
- A receipt or an invoice.

## The page

`/orders/<id>`, by mockup A. **[author]**

```
< Back to orders

Order 10214                                                          [ Print ]
* Processing   Dec 27, 2026, 10:42 AM

Pairs                                                  Payment
[#]  Harbor Low            2 x $89          $178       Paid online
     White, size 42.5          $99
[#]  Lantern Low           1 x $69           $69       Customer
     Black, size 41                                    Anna Smith
------------------------------------------------       anna.smith@example.com
Subtotal                                    $267       5550100
Sale                                        -$20
Promo code SPRING                           -$25       Courier
Delivery                                    Free       8 Garden Street, Springfield, 00000
Total                                       $222
                                                       Note of the staff
Comment of the buyer                                   [ Call before noon           ]
Please ring the bell twice.                            [                            ]
                                                       Buyers do not see it.  [ Save ]
```

- **Status.** Under the number, with the time of the order. When it has changed: "Completed Dec 28,
  2:10 PM by Maria", the email when there is no name, no "by" when the shop did it by itself. Time
  is that of the browser, as in the list.
- **Pairs.** Photo, name, color, size, price, quantity, sum; the old price is crossed out. A product
  without a photo keeps its place empty. Name and price are those of the day of the order.
- **Sums.** "Sale" and "Promo code" only when they took something off. The subtotal is the price
  before both, so the lines add up to the total.
- **Payment.** The words of the list. An order that is paid on receipt adds "To pay: $222" while it
  is in processing.
- **Customer.** The email and the phone are links, `mailto:` and `tel:`.
- **Courier** has the address, **Pickup** the name and the address of the shop.
- **Comment of the buyer** only when there is one.
- Below 1024px the right column goes under the pairs.

**From the list and back.** The number in a row is a link, and its area covers the row, so a press
anywhere opens the order and the middle button opens it in a new tab. The cost: text of a row can
not be selected; the email and the phone are copied from the page. **[proposed]** "Back to orders"
leads to the same tab, filters and page; an order opened by its address leads to `/orders`.

**States.** First load: a skeleton. Failure: the reason and "Try again" inside the shell. An unknown
order, or an address that is no id: "Order not found" with a link to the list.

**A guest** sees the same page. The name, email, phone and address say "Hidden". The comment, the
note, the promo code and who changed the status are not there at all: the API does not send them.

## The note

One text for an order, shared by the staff. **[proposed]**

- The manager and the administrator read it and change it, in an order of any status.
- At most 1000 characters, as a message of the contact form. The limit is `STAFF_NOTE_MAX_LENGTH` in
  `@swoosh/shared`: the notes of leads take it in stage 9.
- "Save" works when the text differs from the saved one. An empty text removes the note. After it
  "The note is saved". A failure leaves the typed text in place.
- **Two people at once.** The one who saves second is refused. The page keeps their text, shows the
  saved one above it with "Someone changed the note while you were writing", and the next "Save"
  replaces it. **[proposed]**
- The note stays when the buyer deletes the account: so do the order and the contacts in it.
- The privacy page says what an order keeps. It gets "and a note the staff may add". **[proposed]**

## The API

| Operation                    | Who            | Answer       | Limit of its own |
| ---------------------------- | -------------- | ------------ | ---------------- |
| `changeOrderNote(id, input)` | manager, admin | `AdminOrder` |                  |
| `guestOrder(id)`             | anyone         | `GuestOrder` | 30 a minute      |

- `orders` gets `note`, a text or `null`, and `note_version`, a number that starts at 1 and grows
  with each change. A migration adds both.
- `AdminOrder` gets `note` and `noteVersion`. No other type has them: `adminOrders`, `myOrder`,
  `orderByToken`, `orderByRequest` and both requests of a guest can not send them.
- `changeOrderNote` takes `note`, where `null` removes it, and the `version` that was read. Another
  version now: `VALIDATION_FAILED` with `version: CHANGED`, as for a review. No order: `NOT_FOUND`.
- A change of the note does not touch the status, and the other way round.
- `guestOrder` answers with the type that `guestOrders` already has. No order: `NOT_FOUND`.

## Print

"Print" opens the print window of the browser, which also saves a PDF. **[author]**

- On the sheet: the logo, the number and the date, the customer, the delivery with the address, the
  payment with "To pay", the pairs, the sums, the comment of the buyer.
- Not on the sheet: the menu, the buttons, photos, the status and **the note of the staff**, since
  the buyer gets the sheet. Without photos it is shorter and reads in black and white.
  **[proposed]**
- A row is not torn between sheets, and the head of the table repeats on each. The title of the page
  is "Order 10214", so the file gets this name.
- A guest prints "Hidden", as on the screen.

## Approaches

**The note.**

- _One text._ Picked: what matters is what is agreed now. The journal will keep the past.
- _A list of comments with authors._ A table, pages and rules of deletion for a shop of a few
  people. It can come later: the text would become its first entry.

**Two changes at once.**

- _Refuse the second one by a version._ Picked: reviews do so already.
- _The last one wins._ The agreement with a buyer would vanish without a word.

**The page of a guest.**

- _A request of its own, `guestOrder`._ Picked: as in stage 3, the type has no personal fields.
- _Take the order from the list that is already loaded._ A link to an order would not open.

## Tests

- API, on the database: the note is saved, changed and removed; the second of two changes is
  refused; a buyer and a guest are refused; the text of the note is in no answer of `adminOrders`,
  `myOrder`, `orderByToken`, `orderByRequest`, `guestOrder` and `guestOrders`; `guestOrder` has no
  data of the buyer.
- Panel: an order of each delivery and payment; the way back keeps the filters; a refused note keeps
  the text; the page of a guest; the note is not on the sheet.
- By hand: orders of one pair and of twenty on A4.

## Docs that change with it

- The design of the panel says that buttons which do not work for a guest come with this stage. They
  come with stage 6: here the only button that changes something is the one of the note, which a
  guest does not see.
- `ai/map.md`, when a task makes it wrong.
