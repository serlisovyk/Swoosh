# Page of an order in the admin panel (MY-982)

Date: 2026-12-27 · Status: approved

The page `/orders/<id>`: what "The page" and "The note" of the
[design of stage 5](2026-12-27-order-page-design.md) leave open. That design holds: this one adds to
it. **[proposed]** marks what changes it or was not said there; the author confirmed it by approving
this document.

## Not here

- "Print": MY-983. Complete, cancel, refund: MY-986.
- **The page of a guest: MY-979. [proposed]** The panel has no guest yet, so nobody could open it
  and nothing could be checked. MY-979 brings the guest and gives both pages, the list and the
  order, their "Hidden".
- A warning about an unsaved note when the page is left: stage 14 brings one for all forms.

## From the list and back

- The number in a row is a link to the order. Its area covers the row, or the card on a phone. A
  middle press or Ctrl opens a new tab. A screen reader hears one link, "10214".
- "Back to orders" leads to the list the order was opened from: the same tab, search, filters,
  sorting and page. A reload of the page keeps that. An order opened by its address or in a new tab
  leads to `/orders`.
- "Back" of the browser does the same and also restores the scroll.
- The menu shows "Orders" as the open section.

## The page

Heading and title: "Order 10214". From the top:

- **Status.** The dot and the word of the list, then the time of the order. Under it, once the
  status has changed: "Completed Dec 28, 2026, 2:10 PM by Maria". The email stands for a missing
  name. No "by" when the shop did it by itself or the account is removed. The year is always there,
  as in the list.
- **Pairs.** The table of the list with its own columns: "Pair" (photo, name, color, size), "Price"
  (the old one crossed out under it), "Quantity", "Sum". The sketch of the stage has no headers;
  they come because the sheet of MY-983 repeats them. **[proposed]** Below 768px a pair is a card.
- **Sums.** "Subtotal", "Sale", "Promo code SPRING", "Delivery", "Total". "Sale" and "Promo code"
  only when they took something off, with a minus. Free delivery says "Free".
- **Comment of the buyer.** Only when there is one, with its line breaks.
- **Payment.** The words of the list, "Refund failed" in red. "To pay: $222" for cash or a card on
  receipt while the order is in processing.
- **Customer.** Name, email, phone. The email and the phone are links.
- **Courier** with the address in one line, or **Pickup** with the name and the address of the shop.
- **Note of the staff**: below.

From 1024px payment, customer, delivery and the note are a column at the right. Below that they go
under the pairs, in the same order.

The page asks the API each time it is opened. What was read before is shown until the answer comes.

## States

| State                                    | What is shown                                                      |
| ---------------------------------------- | ------------------------------------------------------------------ |
| First load                               | "Back to orders" and a skeleton                                    |
| An unknown order, or an address of no id | "Order not found" and "Go to orders", inside the shell             |
| The API fails                            | the message of the failure and "Try again"; "Back to orders" stays |
| A product without a photo                | an empty grey square, as in the list                               |
| A product no longer sold                 | the same line: name, color, size and price are those of the order  |

## The note

A field of several lines with the label "Note of the staff", under it "Buyers do not see it" and
"Save".

- "Save" is off while the text is the saved one, spaces at the ends aside. An empty text removes the
  note.
- While it is being saved the button is busy and a second press does nothing.
- Saved: "The note is saved" in a toast. The field stays, "Save" is off again.
- A failure: its message in a toast. The text stays in the field, "Save" works.
- **Someone saved another note meanwhile.** Above the field: "Someone changed the note while you
  were writing", and their text, or "The note was removed". The typed text stays; the next "Save"
  replaces theirs. If someone was faster again, the same happens once more.
- The field stops at 1000 characters.
- When the session has ended, the sign-in opens, as everywhere in the panel. The typed text is lost.

## Keyboard and screen reader

- The order of Tab: "Back to orders", email, phone, the note, "Save".
- After "Try again" the focus goes to the page, since the button is gone.
- The refusal of a note is announced. The photos are decorations.
