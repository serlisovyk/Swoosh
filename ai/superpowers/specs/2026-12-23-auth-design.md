# Accounts and access

MY-839. What a client of `/graphql` gets.

## Operations

| Operation         | Who    | Answer         | Limit of its own |
| ----------------- | ------ | -------------- | ---------------- |
| `register(input)` | anyone | the new `User` | 5 in 5 minutes   |
| `login(input)`    | anyone | the `User`     | 5 a minute       |
| `logout`          | anyone | `true`         |                  |
| `me`              | signed | the `User`     |                  |

- `register` takes `email`, `password` and optional `name` and `phone`, `login` takes `email` and
  `password`. Both need the captcha. A registration signs the user in.
- An email is only ASCII without quotes, spaces and control characters, as in the contact form: no
  line break and no look-alike letter reaches a letter.
- A `User` has `id`, `email`, `name`, `phone`, `role`, `createdAt` and `emailConfirmedAt`, which
  [email confirmation](2026-12-23-email-confirmation-design.md) sets.
- A taken email at registration is `VALIDATION_FAILED` with `email: TAKEN`. So a registration tells
  whether an email has an account; the captcha and the limit make collecting them slow.
- A wrong email and a wrong password give the same `UNAUTHORIZED` answer in about the same time.

## The session

- A sign-in sets the cookie `swoosh_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, no `Domain`, and
  `Secure` in production. It lives 30 days and is not renewed. A client sends requests with
  `credentials: 'include'`.
- `logout` ends the session of the cookie and removes the cookie. Without a session it still
  answers.
- A session ends for the server at logout or after 30 days, whatever the browser keeps.
- The storefront and the admin panel share the cookie of the API: one sign-in serves both.

## Access

- Every operation is closed unless it is open to anyone.
- An operation may name the roles it is for. A guest on a closed operation gets `UNAUTHORIZED`; a
  user whose role is not named gets `FORBIDDEN`.
- A change of a role works from the next request.
- Some open operations, such as those of the [cart](2026-12-23-cart-design.md), still learn who is
  signed in. There a missing, wrong or ended session means a guest.

## Requests of foreign sites

A page of another site sends no cookie, because of `SameSite=Lax`. A page of another origin of the
same site does, but its request is refused before it runs: the driver takes only requests that need
a preflight one, and CORS answers it for the storefront and the admin panel only.
