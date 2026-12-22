# API Request Logs Plan

**Goal:** every request has a number, found in the answer and in all its log lines; no password,
token or cookie gets into a log. Linear: MY-826.

No new library (the author's choice): Nest's `ConsoleLogger` writes the lines, JSON outside
development, and censors keys with its `redact` option.

## Behavior

| Matter    | Rule                                                                              |
| --------- | --------------------------------------------------------------------------------- |
| Variable  | `LOG_LEVEL`, required: `silent` or a level of Nest, `fatal` to `verbose`          |
| Format    | colored text when `NODE_ENV` is `development`, JSON otherwise                     |
| A request | method, path without the query, status, time. No headers, no bodies               |
| Level     | 5xx `error`, 4xx and a client that left `warn`, the rest `log`                    |
| Number    | `X-Request-Id`; an incoming one is kept only if it is a UUID, else a new one      |
| Errors    | name, message, stack and cause; other properties are dropped                      |
| Censored  | passwords, tokens, cookies by key, any case and depth, in objects passed to a log |

Censoring goes by key, not inside a text, so inputs and bodies are not passed to a log call.

## Files in `apps/api`

- `src/common/logger/`: `logger.service.ts` (a `ConsoleLogger` that adds the number and cleans
  errors), `logger.storage.ts` (`AsyncLocalStorage`), `request-logger.middleware.ts`, utils,
  constants, types, `index.ts`, `tests/`.
- A middleware registered with `app.use` before the body parser, not an interceptor: it also sees a
  404, a broken or too large body and a preflight.
- `src/shared/setup/logger.setup.ts`: connects the logger and the middleware to the app.
- `src/shared/constants/`: the header name. `setupApp` exposes the header in CORS.
- `src/app.factory.ts`: `bufferLogs`, then `setupLogger` before `setupApp`.
- `src/common/config/*`: `logLevel`, `isDevelopment`. `jest.setup.ts`: `LOG_LEVEL` is `silent`.
- `.env.example`, README, `ai/map.md`, `ai/rules/api.md`, a decision: own lines only.

A failed start stays as it is.

## Order

1. `LOG_LEVEL`. Tests: each value is accepted; a missing or unknown one is named.
2. Logger, tested over HTTP with its own controller and a captured output: the answer and every line
   of the request carry one number, also after an await; a UUID is kept, another text is replaced;
   secrets of headers, query and body are in no line; a logged object is censored; the levels; extra
   properties of an error are not written; broken and too large bodies, a preflight and a client
   that left have a line.
3. `createApp` uses it. Tests: those early answers have a number; the storefront may read it.
4. Docs.

## Check by hand

A good request, a 404 and a broken body, found by their numbers, in text and in JSON; a start
without `LOG_LEVEL` names it; `pnpm verify`.
