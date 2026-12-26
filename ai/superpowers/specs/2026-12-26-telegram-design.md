# Telegram Messages

The shop's bot writes about its events to one chat, the one of the owner. It only sends: it takes no
commands. Linear: MY-955.

## Messages

| Event                               | Message               |
| ----------------------------------- | --------------------- |
| Registration through the form (API) | `New user registered` |

A message is in English and names nobody: no name, no email. An account created by an order sends
none: the message about the order will tell of it.

## Sending

- A message leaves as a background job with the retries of a letter: 20, over about 15 hours.
  Telegram being down delays the message and nothing else.
- A registration passes also when its message can not be queued; the log says so.
- Telegram has no key against repeats: a message may rarely arrive twice.
- A refused message, such as with a wrong token or chat, is a failed try. The log has the answer of
  Telegram, never the token or the address of the request.

## Settings

`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are optional and go together: with one of them the API
does not start and names the other, without its value. Without both, also in production, a message
is only written to the log.
