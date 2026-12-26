# Telegraf, through nestjs-telegraf, runs the Telegram bot

Date: 2026-12-26 · Status: accepted

## Context

The owner wants to hear of the events of the shop at once. At first the bot only sends; it is going
to grow, with commands.

## Decision

`telegraf`, built by `nestjs-telegraf` with `launchOptions: false`. A message is a background job.

Rejected:

- `fetch` to the Bot API: enough to send, but commands would need a library and another service.
- grammY: the author chose the pair that has a ready Nest module.

## Consequences

- `launchOptions: false` stays: the launch of the library is not caught, so one that fails, on a
  wrong token or with Telegram down, stops the whole API. `common/telegram` launches the bot itself,
  takes its commands by long polling and tries again a minute after a failure.
- Without a token the bot is built with an empty one and never calls.
- The address of a request holds the token, so the error of a failed message is our own, without the
  error of the library as its `cause`.
- `telegraf` calls through `node-fetch`, which the guard of `jest.setup.ts` does not see: tests get
  no token of a bot, and replace the call where they need one.
- `telegraf` 4.16.3 is from February 2024.
- Telegram has no key against repeats: a message may rarely arrive twice.
