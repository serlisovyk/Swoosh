# Telegram Bot Plan

**Goal:** a message in Telegram about each registration. Linear: MY-955. Behavior:
`ai/superpowers/specs/2026-12-26-telegram-design.md`.

## Files

- `nestjs-telegraf` and `telegraf`: the catalog and `apps/api/package.json`.
- `common/config`: the two variables, both or neither, as the keys of Stripe.
- `common/telegram`, shaped as `common/email`: module, service, input of the job, constants. The
  module builds the bot with `launchOptions: false`; the service has one method for each event,
  queues the text and sends it in the job. The error of a failed send is its own: the one of the
  library may carry the address of the request, which holds the token.
- `AuthService.register`: queues the message and only logs a failure.
- `DemoDataModule` imports the new module: the service of accounts needs it.

## Order

1. The packages and the variables.
2. The module and its service.
3. The registration.
4. The docs: README, map, rule of the API, decision, stack.

## Tests

Unit: the variables; what is queued; the log without the variables; the call of Telegram, replaced
by a stand-in; the error without the token. On the test database: a registration queues the message,
passes when the queue refuses it, and the message leaves after a failed try. The tests have no token
of a bot.

## Check by hand

The built app on port 4120: register without the variables, with one of them and with a wrong token.
A real message needs the author's bot.
