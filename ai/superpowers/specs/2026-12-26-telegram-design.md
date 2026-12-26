# Telegram Messages

The shop's bot writes about its events to one chat, the one of the owner, and answers the commands
from that chat. Linear: MY-955, MY-956, MY-957.

## Messages

Numbers, sums, names of products and ratings below are examples.

| Event                               | Message                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------ |
| Registration through the form (API) | `👤 New user registered`                                                 |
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

## Commands

| Command    | Answer                                                           |
| ---------- | ---------------------------------------------------------------- |
| `/today`   | `📊 Today`<br>`Orders: 5`<br>`Total: $640`<br>`Registrations: 3` |
| `/pending` | `⏳ Waiting for you`<br>`Reviews: 2`<br>`Individual orders: 1`   |
| `/help`    | `🤖 Commands`<br>a line for each command of the menu             |
| `/start`   | the same as `/help`                                              |

- A day starts at 00:00 UTC; the description of `/today` in the menu and in `/help` says so.
- Orders of `/today` are those placed today and not cancelled, unpaid ones included. The total is
  the sum of their totals. Registrations are the accounts created today, also with an order.
- `/pending` counts reviews that wait for the check and individual orders in status `NEW`. Questions
  of the contact form are not counted.
- The menu of Telegram lists `/today`, `/pending` and `/help`.
- Only the chat of `TELEGRAM_CHAT_ID` is answered. Another chat, an unknown command and plain text
  get nothing.
- Commands arrive by long polling. A command sent while the API was down is answered when it starts
  again, with the numbers of that moment; Telegram keeps it for up to 24 hours.
- When the bot can not start, such as with a wrong token or without the network, or Telegram ends
  the polling, as when another program takes the commands of the same token, the API works as usual,
  the log has the reason without the token, and the bot tries again in a minute.
- A network that fails while the bot already takes commands is retried by the library every few
  seconds, without a line in the log.
- A command that fails gets no answer; the log says why.
- Without the two variables no command is taken.

## Settings

`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are optional and go together: with one of them the API
does not start and names the other, without its value. Without both, also in production, a message
is only written to the log.
