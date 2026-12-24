# Email confirmation

MY-867. What a client of `/graphql` gets.

## Operations

| Operation                  | Who    | Answer | Limit of its own |
| -------------------------- | ------ | ------ | ---------------- |
| `confirmEmail(input)`      | signed | `true` | 5 in 5 minutes   |
| `requestEmailConfirmation` | signed | `true` | 5 in 5 minutes   |

- A `User` has `emailConfirmedAt`, `null` until the email is confirmed. The user reads it on their
  own record; the administrator, who reads every `User`, sees it too.
- A new account is unconfirmed, and so are the first administrator and every account made before.
- An unconfirmed email blocks nothing.
- `confirmEmail` takes `token` and needs no captcha. It confirms only the signed-in account that the
  link was sent for: `2026-12-24-order-statuses-design.md`, MY-858.
- `requestEmailConfirmation` sends the welcome letter once more. For a confirmed email it answers
  the same and sends nothing.

## The link

- The letter leads to `/confirm-email?token=<token>` of the storefront, at `WEB_URL`. The page does
  not exist yet.
- The link lives 3 days and works once. A new one replaces the previous one of the same user. The
  database keeps only the hash of the token.
- A used, expired, replaced and unknown token, the token of a password reset and the token of
  another account give the same answer: `VALIDATION_FAILED` with `token: INVALID`. A confirmation
  link resets no password.
- Of two requests with one token at the same moment, one passes.

## The letter

- A registration and `requestEmailConfirmation` only queue a job. The job makes the token and writes
  the welcome letter.
- If that job cannot be queued at registration, the registration still succeeds and the log has the
  reason. The user asks for the letter again.
- The welcome letter has the button «Подтвердить почту», says that it works after a sign-in and how
  long the link lives, asks a person who did not register not to press it, and links to the shop.
