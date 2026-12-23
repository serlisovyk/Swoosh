# Newsletter Form Plan

**Goal:** a guest leaves an address, the administrator sees and deletes it. Linear: MY-848.
Behavior: `ai/superpowers/specs/2026-12-23-newsletter-design.md`.

## Files

- `apps/api/src/modules/newsletter/`: table, repository, service, resolver, input, types, constants.
  The input picks `email` from `NewUserInput`.
- A migration with the table: the address is unique, a repeated insert does nothing.

## Order

1. Subscribing.
2. The list and the deletion for an administrator.
3. The map and the README of the API.

## Tests

On the test database, through GraphQL: a guest subscribes, the same address again and at once,
refused addresses, the captcha, the limit, roles, pages, the order, the deletion.

## Check by hand

The built app on its own database: subscribe, repeat, list, delete, errors.
