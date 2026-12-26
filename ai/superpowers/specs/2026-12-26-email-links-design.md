# Pages of the links in letters (MY-903)

The storefront side of the [password reset](2026-12-23-password-reset-design.md), the
[email confirmation](2026-12-23-email-confirmation-design.md) and the
[change of the email](2026-12-24-email-change-design.md). All pages have the breadcrumbs and the
heading of sign-in and one narrow panel: about 540px in the middle from 1200px, the full width
below.

## Pages

- `/forgot-password`, linked as "Forgot password?" under the password of sign-in: email and captcha.
  After success one text for any email replaces the form. A later visit shows the form again.
- `/reset-password?token=…`: password, password again, captcha. After success: the password is
  changed, a button to sign in, and the browser reads again who is signed in, without a message of
  an ended session.
- `/confirm-email?token=…` and `/confirm-email-change?token=…`: a button; opening sends nothing. A
  guest is asked to sign in and comes back with the token. While the session is unknown the panel is
  a skeleton. After success: a text, a link to the account, the session is read again.
- A signed-in person may open every one of them. `/forgot-password` and `/reset-password` are never
  return addresses.

## The token

- It leaves the address after it was used; the result stays on the page.
- A missing or refused token gives one screen, "The link no longer works", with a button to where a
  new one is asked for: `/forgot-password`, `/account`, `/account/profile`.
- No page sets a referrer policy: the default of a browser sends another site the origin only.

## Errors

- Rules are checked before the request; a refused password stands under its field and the link stays
  alive.
- Too many requests, a refused captcha and an API that cannot be reached are announced as on
  sign-in.
- An email that another account took after the change was asked for has a screen of its own.

## Differences from the design

- The field takes an email, not a login.
- Only the request and the sent text are drawn; the other screens use the same panel.
