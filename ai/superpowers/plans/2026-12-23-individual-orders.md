# Individual Orders Plan

**Goal:** a guest asks for a pair, a manager follows the request. Linear: MY-846. Behavior:
`ai/superpowers/specs/2026-12-23-individual-orders-design.md`.

The sample is `modules/contact-requests`. The captcha and the rate limit are used as they are; the
letter has other fields, so it is its own. The style of a typed message is the same in both letters,
so it moves to their layout first. Nothing else of contact requests changes.

## Files

- `apps/api/src/common/email/`: the letter about an individual order.
- `apps/api/src/modules/individual-orders/`: table, repository, service, resolver, input, types,
  constants.
- A migration with the table, its status enum and an index on the status.

## Order

1. The letter about an individual order.
2. Taking a request: the row and the letter in one transaction.
3. The list with the status filter, for a manager and an administrator.
4. The change of a status and the deletion.

## Tests

Unit: the queued letter, the template with and without a message and with markup. On the test
database, through GraphQL: a guest sends, each refused field, the captcha, the limit, a failed
letter leaves no request, roles, pages, the order, the filter, the status, the deletion.

## Check by hand

The built app on its own database: send the form, open the saved letter, list, filter, change the
status, delete, errors.
