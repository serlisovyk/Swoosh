# Password reset

MY-841. What a client of `/graphql` gets.

## Operations

| Operation                     | Who    | Answer | Limit of its own |
| ----------------------------- | ------ | ------ | ---------------- |
| `requestPasswordReset(input)` | anyone | `true` | 5 in 5 minutes   |
| `resetPassword(input)`        | anyone | `true` | 5 in 5 minutes   |

- `requestPasswordReset` takes `email`, `resetPassword` takes `token` and `password`. Both need the
  captcha.
- A request answers in the same way and time whether the email has an account or not: it only queues
  a job. The job looks for the user, makes the token and writes the letter.
- The password follows the rules of registration. A refused password leaves the link alive.

## The link

- The letter leads to `/reset-password?token=<token>` of the storefront, at `WEB_URL`. The page does
  not exist yet.
- The link lives 1 hour and works once. A new one replaces the previous one of the same user. The
  database keeps only the hash of the token.
- A used, expired, replaced and unknown token give the same answer: `VALIDATION_FAILED` with
  `token: INVALID`.
- Of two requests with one token at the same moment, one passes.

## After the reset

- The new password, the removal of the token and the end of every session of the user happen
  together or not at all. The reset signs no one in.
- A job removes expired tokens once a day.

## The letter

In Russian: a new password was asked for, a button to set it, the link lives an hour, and a person
who did not ask may ignore the letter: the password stays.
