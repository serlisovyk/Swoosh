# Change of the email

MY-930. What a client of `/graphql` gets. It adds two operations to
[accounts](2026-12-23-auth-design.md).

| Operation                   | Who    | Answer | Limit of its own |
| --------------------------- | ------ | ------ | ---------------- |
| `requestEmailChange(input)` | signed | `true` | 5 in 5 minutes   |
| `confirmEmailChange(input)` | signed | `true` | 5 in 5 minutes   |

`requestEmailChange` takes `email`, the new one, and `currentPassword`. `confirmEmailChange` takes
`token`. Neither needs the captcha or a confirmed email.

## The request

- A letter with a link goes to the new address. The account keeps its email, and a sign-in works
  with it, until the link is used.
- The link leads to `/confirm-email-change?token=<token>` of the storefront, at `WEB_URL`. The page
  does not exist yet.
- The link lives 3 days and works once. A new request replaces the previous one of the same user,
  with its address. The database keeps only the hash of the token.

## The change

- `confirmEmailChange` works only for the signed-in account that asked for the change.
- The email becomes the new one and is confirmed at once: the guest orders made with it show up, and
  those made with the old one no longer do. An order keeps the email it was placed with.
- The other sessions of the user end, the present one stays.
- The earlier links to confirm the email or to reset the password stop working.
- A letter without any link of its own goes to the old address: the email was changed, and what to
  do if it was not you.

## Errors

A refusal changes nothing.

| Case                                                              | Answer                                          |
| ----------------------------------------------------------------- | ----------------------------------------------- |
| Not signed in                                                     | `UNAUTHORIZED`                                  |
| A wrong password                                                  | `VALIDATION_FAILED`, `currentPassword: INVALID` |
| The present email                                                 | `VALIDATION_FAILED`, `email: INVALID`           |
| An email of another account, at either step                       | `VALIDATION_FAILED`, `email: TAKEN`             |
| A used, expired, replaced or unknown token, or of another account | `VALIDATION_FAILED`, `token: INVALID`           |
| A sixth call within 5 minutes                                     | `TOO_MANY_REQUESTS` with `retryAfter`           |

The email follows the rules of registration. So, as a registration, the request tells whether an
email has an account.

## At the same moment

- Two accounts taking one email: one gets it, the other `email: TAKEN`.
- A change of the password during a request: the request is refused with `currentPassword: INVALID`.
- A change or a reset of the password that ends the session of a confirmation before it: the
  confirmation is `UNAUTHORIZED`.
- A deletion of the account: a change that started first finishes before it; one that comes later is
  `UNAUTHORIZED`.
- A sign-in with the old email that has not finished when the email changes is refused.
- A password reset or a confirmation link asked for the old address: no link for the account
  outlives the change.
