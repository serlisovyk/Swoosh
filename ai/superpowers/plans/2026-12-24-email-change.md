# Change of the email (MY-930)

Spec: `ai/superpowers/specs/2026-12-24-email-change-design.md`.

## Approach

In `auth`, a third service next to the confirmation and the password reset. The new address waits in
`one_time_tokens`, in a new column `new_email` of the token with the new purpose `EMAIL_CHANGE`: the
primary key already makes a new request replace the previous one, and the daily cleanup removes it.
One migration. No job of its own: the request answers about the password and a taken email anyway,
and the letter is queued in the transaction that saves the token.

The change locks the account by its present email, checks that its session still exists and takes
the token, in the order of a deletion: account, then its links. A sign-in and the jobs of the
password reset and of the email confirmation lock the account by its email too, so none of them
writes a session or a link for an address that the account has just left. The unique index on the
email decides between two accounts.

## Steps

1. `auth`: `requestEmailChange`, the column, the letter with the link.
2. `auth`, `users`: `confirmEmailChange`, the letter to the old address, the locks by email.
3. Docs: README of the API.

## Tests

`modules/auth/tests/email-change.integration.spec.ts`: both operations, refusals, limits, guest
orders, and the races with another account, a password change, a deletion and a password reset. Each
letter has a test of its template. Each race is seen red without its lock.

By hand: register, request, open the letter, confirm, read the second letter, sign in.
