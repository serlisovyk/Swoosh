# The current user in the storefront (MY-901)

How the site knows who has opened it. The sign-in page is MY-902, the rest of the account comes with
its own tasks.

## Who is here

The browser asks the API for `me` once for the whole page. Nothing personal is rendered on the
server.

| Answer                  | State       |
| ----------------------- | ----------- |
| none yet                | loading     |
| the user                | signed in   |
| `UNAUTHORIZED`          | guest       |
| any other, or no answer | unavailable |

Unavailable is not a guest: the person is not logged out, the catalog works, the header looks as for
a guest and an account page says that the shop cannot be reached, with a retry.

## Header and menu

A signed-in person sees "Account" in place of "Sign in / Register", and the icon of the account
leads to `/account` instead of `/sign-in`. Until the answer they look as for a guest.

## Account pages

- Everyone sees the title; the content is a skeleton until the answer.
- A guest goes to `/sign-in?returnTo=<the address asked for>`, and no data of an account is
  requested.
- `/account` greets the person by name, when there is one, and has "Log out".
- The return address is taken only when it is a path inside the site. Anything else becomes
  `/account`.

## Log out

The session is ended, the cache of the browser is emptied and the account page sends the guest to
the sign-in. "Back" shows no personal data for the same reason. When the API refuses or does not
answer, a message says why and the person stays signed in.

## A session that ended

When a signed-in person gets `UNAUTHORIZED` from any request, the cache is emptied and one message
says "Your session has ended. Sign in again.". An account page then sends them to the sign-in. A log
out in another tab is seen this way after the next request.
