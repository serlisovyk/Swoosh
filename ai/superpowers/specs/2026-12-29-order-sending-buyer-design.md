# Sent order for a buyer (MY-988)

Date: 2026-12-29 · Status: approved

It adds to the design of [sending](2026-12-28-order-sending-design.md) what a buyer sees in the
storefront. **[author]** marks a decision of the author, **[proposed]** a call of Claude.

## Words

| Status `SENT` | Badge              |
| ------------- | ------------------ |
| courier       | "Sent"             |
| pickup        | "Ready for pickup" |

- Both in the history of orders, on the page of an order in the account and on the page of the link
  from the letter. The colour stays the blue outline.
- The other statuses read as before. The panel reads as before until MY-989.

## The hours of the shop

- The shop of an order in the API gets one field, `openingHours`. It is the hours of the shop of
  that name today; null when there is no such shop any more. **[author]**
- The page of a pickup order shows them under the address, in the block of the recipient, and
  nothing when the field is null. They are shown in every status. **[proposed]**

## Payment

A sent order has no notice of the payment and no button "Pay now", also after a return from the
payment page. Nothing changes for that: only an order in processing is awaited.

## Not doing

The letters, a list of the events of an order, the panel.
