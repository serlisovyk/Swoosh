# Actions with an order in the admin panel (MY-986)

Date: 2026-12-29 · Status: approved

"Complete", "Cancel" and "Refund" on the page of an order. It adds to the
[page of an order](2026-12-27-admin-order-page-design.md) and stage 6 of the
[panel](2026-12-27-admin-panel-design.md). What the API allows is in
[payments](2026-12-24-payments-design.md). **[proposed]** marks what was not said before.

## Which buttons

Under the status. Only what the API accepts for the order:

| Button   | Status             | Payment                                                |
| -------- | ------------------ | ------------------------------------------------------ |
| Complete | processing or sent | paid online, or none to take online (cash, card, zero) |
| Cancel   | processing or sent | anything but paid online                               |
| Refund   | any                | paid online, refunding, refund failed                  |

- "Refund" is for the administrator. A manager does not see it.
- A refunding order keeps "Refund": the API takes it to push a stuck return. **[proposed]**
- With no button nothing is shown.

## Confirmation

Each button opens a dialog that says what happens and that it can not be undone:

| Action                           | What the dialog says                                             |
| -------------------------------- | ---------------------------------------------------------------- |
| Complete                         | a letter to the buyer                                            |
| Cancel                           | a letter to the buyer; the pairs go back in stock                |
| Refund, order not finished       | the money goes back; the order is cancelled, pairs in stock      |
| Refund, order finished           | the money goes back; status and stock stay; a letter when it has |
| Refund while the money is coming | it asks for the return again; the money is not returned twice    |

A dialog that cancels the order has a field for the reason, at most 500 characters, optional; the
buyer reads it in the letter. "Go back" closes the dialog without a change.

## While it is sent and after

- The confirm button is busy and a second press does nothing. The dialog can not be closed until the
  answer comes. **[proposed]**
- Success: a toast, the dialog closes, the page shows the new status and payment, the focus is on
  them. The list and its counters are read anew when it is opened.
- The order was changed meanwhile: "The order has changed meanwhile, so nothing was done. Check it
  and try again." The dialog closes and the order is read anew.
- Another failure: its message in a toast, the dialog closes, the order is read anew.
- "Refunding" turns into "Refunded" or "Refund failed" when the order is opened or reloaded again;
  the page does not ask by itself. **[proposed]**

## Guest

A guest sees the buttons of the administrator, disabled, and above them "A guest can not change an
order." The sentence is always on the screen and describes each button for a screen reader.

## Browser test

A guest of the storefront places an order; the administrator of the test data signs in to the panel,
completes it and sees it completed in the list. On a desktop and a phone.
