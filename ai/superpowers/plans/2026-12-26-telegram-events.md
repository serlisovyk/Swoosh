# Telegram Events Plan

**Goal:** a message in Telegram about each event of the shop. Linear: MY-956. Behavior:
`ai/superpowers/specs/2026-12-26-telegram-design.md`.

## Files

- `common/telegram`: one method of the service for each event, each takes the transaction; the texts
  are built in `telegram.utils.ts`, the fixed ones are constants, the data of a call has its type in
  `telegram.types.ts`.
- `OrdersService`, `OrderPaymentService`: next to the letter of the order and of its payment.
- `ContactRequestsService`, `IndividualOrdersService`: in the transaction that saves the record.
- `ReviewsService`: in the transaction of a new and of a changed review. `ProductsService.findNames`
  takes the transaction: the name is read inside it.
- `scripts/demo-data`: the bot is muted, as the letters are, in place of `TelegramModule`.

## Order

1. Orders and their payments.
2. The forms.
3. Reviews.
4. The docs.

## Tests

Unit: the text of each message. On the test database, for each event: the queued message, and that
nothing is left when the transaction fails after the message was queued. One message for an order
with a new account; none for a repeated request or notification. The demo data writes none.

## Check by hand

The built app on port 4130 with an own database, without the variables of Telegram: each event
through GraphQL, a signed notification of Stripe for the payment, and the message in the log. The
real bot is not tried here.
