# Own logger on top of Nest's, no logging library

Date: 2026-12-22 · Status: accepted

## Context

The API needs structured logs, a number for every request and no secrets in them. Atrium does this
with nestjs-pino. Nest 12's `ConsoleLogger` already writes JSON and censors keys.

## Decision

`common/logger` extends `ConsoleLogger`, keeps the number of a request in `AsyncLocalStorage` and
writes the line about a request from one middleware. No logging library.

Rejected:

- pino with pino-http and nestjs-pino: four dependencies for what fits in a few small files.
- An interceptor instead of the middleware: it misses a 404, a broken or too large body, a preflight
  and a request that a guard refused.

## Consequences

- No new dependency, and the code reads without knowing pino.
- We give up pino's speed, its transports and its ecosystem. A line is written by the process
  itself.
- Censoring goes by key in logged objects, not inside a text such as an error message.
- The logger overrides a protected method of `ConsoleLogger`, which an update of Nest can change;
  the tests of the logger show it.
