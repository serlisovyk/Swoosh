# The section of customers in the panel (MY-1017)

Date: 2027-01-01 · Status: proposed

The second task of stage 20 of the [admin panel](2026-12-27-admin-panel-design.md). The requests
exist since [MY-1016](2027-01-01-customer-and-subscribers-design.md), so the API does not change.
**[author]** marks a decision of the author, **[proposed]** a choice of this document.

## Intent

"I have bought from you before", says a person on the phone. The owner finds them by a part of the
name or the email and sees in half a minute what they bought, when and for how much.

## Not doing

Changing or deleting a buyer, signing in as one. Their address, cart, favorites and reviews. Filters
and sorting of the list. A file of customers. A version for a guest **[author]**.

## Who gets in

| Who              | The menu    | The address                                     |
| ---------------- | ----------- | ----------------------------------------------- |
| An administrator | "Customers" | Everything                                      |
| A manager        | Nothing     | "This section is for administrators only."      |
| A guest          | Nothing     | "This section is for the staff only.", as Staff |

Nothing is asked from the API for a manager or a guest. "Customers" stands in the group "Sales",
after "Orders".

## The list, `/customers`

| Column     | What is in it                                                    |
| ---------- | ---------------------------------------------------------------- |
| Customer   | The name, a link to the page; the email if no name               |
| Email      | The address, with "Not confirmed" under it until it is confirmed |
| Registered | The date and the time, as in the other lists                     |

- The newest first, 20 on a page. The search and the page live in the address, as in "Orders".
- The search finds a part of the name or the email. A new search starts from the first page.
- Only buyers, without the staff, as the group of the common search. **[proposed]** People of the
  staff have their own section; the page of one still opens from their order.
- Loading, "No customers yet", "Nothing found" with "Clear search", a failure with "Try again".
- The number and the sum of orders are not in the list: the API counts them for one buyer.

## The page, `/customers/<id>`

- **Head:** the name, or the email without one, and "Back to customers", which keeps the search.
- **Contacts:** the email and the phone as links; "Email confirmed" with its date or "Email not
  confirmed"; "Registered" with its date; "Works in the shop: Manager" for the staff.
- **Purchases:** "Orders" and "Total spent", with a line when some orders are left out: "2 orders
  are not in the total: cancelled, or the money was returned."
- With an email that is not confirmed the block says: "Orders placed without signing in are not
  shown until the email is confirmed." Otherwise the owner would take a missing order for a mistake
  of the panel. **[proposed]**
- **Orders:** the number as a link, the time, the pairs, the delivery, the payment, the status and
  the total, in the look of the list of orders. 20 on a page, the page lives in the address.
- The pairs are text without photos: `customerOrders` has none, and the list answers "what" without
  them. **[proposed]**
- No orders: "No orders yet".

The buyer and the orders are two requests. A failed list of orders has its own "Try again" and hides
no contacts. An unknown id: "Customer not found" with a link to the list.

## From an order and back

The block "Customer" on the page of an order gets a link "All orders of this customer". It is shown
to an administrator when the order belongs to an account, a guest order with a confirmed email too.
A manager and a guest see the block as today.

- _"Back to orders" of an order always leads to the orders._ Picked. **[proposed]** The way back to
  the buyer is the new link, or "Back" of the browser.
- _It remembers where the person came from._ Handy, but every page of a record would have to learn
  about lists that are not its own.

## The common search

`Ctrl+K` gets the group "Customers" for an administrator, after the orders: the name, and the email
with the date under it. "All 12 customers" opens the list with the same search. The hint and the
placeholder name customers too.

## Tests

- The list: the columns, a person without a name, the search and the page in the address, each
  state, a page past the last one.
- The page: a buyer with and without a name, a phone, a confirmed email; the line about the orders
  left out, with one and with several; no orders; the second page; a failure of each request alone;
  an unknown id; an account of the staff.
- The link of an order for an administrator, a manager and a guest, and without an account.
- The search: the group, its order, "All", and no group for a manager.
- The menu and the address for each role, without a request.
- Browser: a buyer is found by a part of the name, the page shows their order, the order leads back
  to the buyer. At 1280 and 375 pixels, with axe.
