# Telegram Messages

The shop's bot writes about its events to one chat, the one of the owner. It only sends: it takes no
commands. Linear: MY-955, MY-956.

## Messages

Numbers, sums, names of products and ratings below are examples.

| Event                               | Message                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------ |
| Registration through the form (API) | `New user registered`                                                    |
| New order                           | `🛒 New order #1024`<br>`Total: $129`<br>`Delivery: Courier`             |
| New order that opened an account    | the same with a fourth line, `Account created with the order`            |
| An order is paid                    | `💰 Order #1024 paid`<br>`Amount: $129`                                  |
| The money of an order is returned   | `↩️ Order #1024 refunded`<br>`Amount: $129`                              |
| A question from the contact form    | `✉️ New question from the contact form`                                  |
| A request for an individual order   | `👟 New individual order request`                                        |
| A review is written or changed      | `⭐ Review waiting for approval`<br>`Product: Forum`<br>`Rating: 4 of 5` |

A message is plain text in English, without markup, links or buttons. It names no person and holds
nothing that a visitor typed. Sums are in dollars.

- An order that is paid and one whose money is returned write when the letter to the buyer about it
  leaves. A payment that the order does not take, and its return, write nothing.
- A changed review waits for the check again, so it writes again.
- A change of the status of an order and the newsletter write nothing.
- The demo data writes nothing.

## Sending

- A message is queued in the transaction of its event: a change that is not saved writes nothing,
  and an event whose message can not be queued is not saved. A repeated request of an order and a
  repeated notification of Stripe change nothing, so they write nothing.
- A registration is the exception: it passes also when its message can not be queued; the log says
  so.
- A message leaves as a background job with the retries of a letter: 20, over about 15 hours.
  Telegram being down delays the message and nothing else.
- Telegram has no key against repeats: a message may rarely arrive twice.
- A refused message, such as with a wrong token or chat, is a failed try. The log has the answer of
  Telegram, never the token or the address of the request.

## Settings

`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are optional and go together: with one of them the API
does not start and names the other, without its value. Without both, also in production, a message
is only written to the log.
