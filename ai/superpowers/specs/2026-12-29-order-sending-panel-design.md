# Sending an order from the admin panel (MY-989)

Date: 2026-12-29 · Status: waits for the author

It adds to the [actions with an order](2026-12-29-order-actions-design.md) the move the API got with
[sending](2026-12-28-order-sending-design.md). **[author]** marks a decision of the author,
**[proposed]** a call of Claude.

## The button

| Delivery | Button             | Title of the dialog                     | Confirm         |
| -------- | ------------------ | --------------------------------------- | --------------- |
| courier  | "Mark as sent"     | "Mark order 10214 as sent?"             | "Mark as sent"  |
| pickup   | "Ready for pickup" | "Mark order 10214 as ready for pickup?" | "Mark as ready" |

- The labels of the button are the task's; the titles and the confirm buttons are **[proposed]**.
- It stands first, before "Complete". **[author]**
- Only for an order in processing that is paid online, or has no money to take online. An unpaid
  order has no such button. **[author]**
- The dialog says that the buyer gets a letter: the order is on its way, or ready for pickup.
  **[author]** It can not be undone, and it has no field for a reason.
- The toast: "The order is marked as sent" or "The order is ready for pickup". **[proposed]**
- While it is sent, after a refusal and for a guest it behaves as the other actions. Sent by
  somebody else meanwhile: "The order has changed meanwhile, so nothing was done."

## A sent order

- The status reads "Sent" for a courier and "Ready for pickup" for a pickup: in the list, on the
  page and in the line of who changed it. **[proposed]**
- "To pay" stays on its page when it is paid on receipt. **[author]**
- The list has one tab "Sent" for both, between "Processing" and "Completed", with its count, at
  `?status=sent`. **[author]**

## Browser test

The walk of the panel goes from new through sent to completed.

## Not doing

Marking several orders at once. No change in the API and the shared code.
