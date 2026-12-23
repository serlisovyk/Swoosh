# Contact Requests Plan

**Goal:** a guest asks a question, the manager gets a letter and answers it. Linear: MY-847.
Behavior: `ai/superpowers/specs/2026-12-23-contact-requests-design.md`.

## Files

- `apps/api/src/common/config/`: the required `MANAGER_EMAIL`.
- `apps/api/src/common/email/`: the reply address of a letter, the letter about a request.
- `apps/api/src/modules/contact-requests/`: table, repository, service, resolver, input, types,
  constants.
- A migration with the table.

## Order

1. A letter may carry a reply address: in its job, in the call to Resend and in the saved file.
2. The letter about a request and `MANAGER_EMAIL`.
3. Taking a request: the row and the letter in one transaction.
4. The list and the deletion for a manager and an administrator.

## Tests

Unit: the config, the queued letter, what reaches Resend, the template with markup and line breaks.
On the test database, through GraphQL: a guest sends, each refused field, the captcha, the limit, a
failed letter leaves no request, roles, pages, the order, the deletion.

## Check by hand

The built app on its own database: send the form, open the saved letter, list, delete, errors.
