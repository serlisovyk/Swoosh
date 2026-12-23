# Email Confirmation Plan

**Goal:** a user proves that the email is theirs by a link in the welcome letter. Linear: MY-867.
Behavior: `ai/superpowers/specs/2026-12-23-email-confirmation-design.md`.

## Files

- `modules/users`: the column `email_confirmed_at`, the field of `User`, `confirmEmail`.
- `modules/auth`: the purpose `EMAIL_CONFIRMATION`, `email-confirmation.service.ts`, two mutations,
  their input; `register` asks for the letter.
- `common/email`: the welcome letter takes the token.
- A migration.

## How

- The tokens, their table and their queries are those of the password reset.
- The job holds the id of the user. It does nothing for a confirmed or a missing one; otherwise it
  stores the new token and queues the letter in one transaction.
- A confirmation is one transaction: delete the live token and take its user, store the date.
- The user is written before the letter is queued. A queue that refuses the job must not turn a
  registration that happened into an error, which a retry would answer with a taken email: the error
  is logged. One transaction for user, session and job would hold a connection while the password is
  hashed.
- "Send again" is the same job and letter: the task asks to send the letter again.

## Tests

On the test database, through GraphQL: the path through the letter, each bad token, both purposes,
two requests at once, sending again, a refused queue, the limits, the account without confirmation.

## Check by hand

The built app on its own database: register, open the saved letter, confirm, repeat.
