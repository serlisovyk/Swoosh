# Printing an order (MY-983)

Date: 2026-12-29 · Status: built, not yet approved

Adds "Print" to the [page of an order](2026-12-27-admin-order-page-design.md). The sheet goes into
the parcel, so the buyer reads it. The browser makes the paper or the PDF: no library, no new route.

## The button

"Print" stands with the buttons of the order and opens the print window of the browser. It is there
for every order in every status, and for a guest it works: the sheet then keeps "Hidden".

## The sheet

From the top: the logo, "Order 10214", the status and the time of the order, payment, the buyer,
delivery, the pairs, the sums, the comment of the buyer.

Not on it: the menu and the bars, "Back to orders", buttons, toasts, the note of the staff, the
history, the line that says who changed the status and when, and an open menu or confirm window.
Printing by the menu of the browser gives the same sheet.

- A row of the pairs does not break between sheets, and the head of the table is on each sheet with
  rows.
- The pairs are a table on paper however narrow the sheet is.
- Nothing is told by colour alone, so black and white reads.
- The default name of the PDF comes from the title of the page, so it has the number and no name of
  a person.
