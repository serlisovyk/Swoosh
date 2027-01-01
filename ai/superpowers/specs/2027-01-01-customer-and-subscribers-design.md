# A buyer with their orders, and the subscribers as a file (MY-1016)

Date: 2027-01-01 · Status: proposed

The first task of stage 20 of the [admin panel](2026-12-27-admin-panel-design.md): the API. The
panel shows buyers in MY-1017 and subscribers in MY-1018. **[author]** marks a decision of the
author, **[proposed]** a choice of this document.

## Intent

A buyer calls with a complaint. The owner needs everything this person bought, not one order. The
list of subscribers is needed by a service of mailings, since the panel sends no letters to them
**[author]**.

## Not doing

Changing or deleting a buyer, signing in as one, their address, cart, favorites and reviews. Letters
to subscribers. A version for a guest: there is no such request at all **[author]**. The search of
subscribers by an address comes with its page, in MY-1018.

## The requests

All for administrators only.

| Operation                               | What it gives                                  |
| --------------------------------------- | ---------------------------------------------- |
| `users(input)`                          | As today, and `search` looks in the name too   |
| `customer(id)`                          | One account with the numbers of its orders     |
| `customerOrders(id, input)`             | Its orders, a page at a time, the newest first |
| `newsletterSubscriptionsCsv(separator)` | The text of a CSV file with every subscriber   |
| `adminSearch`                           | A new group `customers`; null for a manager    |

And `AdminOrder` gets `customerId`, for the way from an order to its buyer.

- _Two requests, the buyer and the orders._ Picked. **[proposed]** The next page of orders does not
  count the sums again.
- _A filter `customerId` in `adminOrders`._ It would bring the filters, the sorting and the file for
  free, but that request is open to a manager, and this section is not.

## A buyer

`customer` gives the id, the email, the name, the phone, the role, the date of the account, when the
email was confirmed, and:

| Field               | What it counts                               |
| ------------------- | -------------------------------------------- |
| `orderCount`        | Every order, as many as `customerOrders` has |
| `leftOutOrderCount` | How many of them the sum leaves out          |
| `orderTotal`        | The sum of the others, in whole cents        |

**What the sum leaves out**

- _Cancelled orders, and those whose money is returned or on its way back._ Picked. **[proposed]** A
  completed order that was refunded stays completed, so its status alone is not enough. A failed
  refund is counted: the shop still has the money.
- _Only cancelled orders_, as `/today` of the bot does. One rule for both, but a buyer who returned
  a pair would look like one who kept it.
- _Everything that is not completed._ The sum would be what the shop has surely earned, but an order
  that is paid and on its way would be missing.

An order that is not paid yet is counted: an online one is cancelled by itself after two hours, and
the others are paid on receipt.

**Which orders are theirs:** the same as in the account on the site. Orders placed when signed in,
and, once the email is confirmed, guest orders with that email. Without the confirmation anyone
could have written it, so guest orders are left out.

- An account of the staff opens too: they also buy.
- No such account: `NOT_FOUND`. After an account is deleted its orders stay in the list of orders,
  and there is no buyer.
- No orders: three zeros and an empty page.
- The hash of the password, the sessions and the saved address are not among the fields.

`customerId` of an order is the account it belongs to by the same rule, or null. A manager gets it
as well: it is only an id, and `customer` refuses them.

## The search

`users` finds a part of a name or of an email, in any case; the section "Staff" keeps working. The
task expected the name to be there already, but today only the email is searched.

`adminSearch` gets its group here and not in MY-1017: it is a change of the API. It has only buyers,
without the staff, as the section will. **[proposed]**

## The file of subscribers

Made as [the files of orders and products](2026-12-30-csv-export-design.md): a text in the answer,
the separator by choice, the mark of UTF-8, five times a minute.

| Column     | Example            |
| ---------- | ------------------ |
| Email      | `nina@example.com` |
| Subscribed | `2026-12-31 18:04` |

- The newest first. No subscribers: only the headings.
- **The limit is 100 000 rows**, not 10 000 as for orders. **[proposed]** Orders over the limit are
  narrowed by a filter; here is nothing to narrow, and the whole list is the purpose. Above it:
  `input: TOO_LONG`.
- An address that starts with `=`, `+` or `-` gets the apostrophe of the other files, or Excel would
  run it as a formula. Such an address has to be corrected before a mailing. It is rare.
- The log says who downloaded the file and how many rows it had, without addresses.

## Tests

API, integration:

- The numbers and the sum against the orders of a buyer: one completed, one on its way, one
  cancelled, one completed and refunded, one with a failed refund, a promo code, a paid delivery.
- A guest order with a confirmed and with an unconfirmed email; an order of another person.
- No orders, an unknown id, a deleted account, an account of the staff.
- `customerId` of an own order, of a guest order with a confirmed email, of a stranger.
- The search by a part of a name, by an email, with `%` in the text, together with `roles`.
- `customers` in the common search for an administrator and for a manager.
- The file: both separators, an empty list, the limit, an address that looks like a formula.
- A manager, a buyer and a guest are refused by each request.

By hand: the file in Excel.
