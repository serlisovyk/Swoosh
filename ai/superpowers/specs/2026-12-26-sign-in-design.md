# Sign in and registration (MY-902)

The first forms of the site. Who is signed in is in the
[spec of the current user](2026-12-26-current-user-design.md).

## Pages

- `/sign-in`: email and password. `/register`: email, name, phone, password, password again and the
  consent with a link to the privacy page. Name and phone are optional; a phone is digits only.
- Beside the form stands the way to the other page, which keeps `returnTo`. From 768px it is the
  right half, below that it stands under the form.
- While the session is unknown the panel is a skeleton. A signed-in person goes to the return
  address, without one to the account; so does the one who has just signed in.
- `/sign-in` and `/register` are never return addresses, as the
  [pages of a forgotten password](2026-12-26-email-links-design.md).

## Errors

- Simple rules are checked before the request; the API's errors of fields stand under the same
  fields. Focus goes to the first wrong field. An error stays until the next submit.
- What was typed stays, except the passwords.
- Above the button, announced: a wrong email or password (one text for both), too many attempts, a
  refused captcha, an API that cannot be reached, a captcha that has not passed yet.
- A second press while the request runs sends nothing.

## Captcha

Cloudflare Turnstile under the fields. Its token is sent once: after any refused request a new one
is taken. When the script does not load or the check fails, a text says to check the connection and
content blockers and to reload the page. Without the API the form is still there.

## Differences from the design

- Errors stand under their fields, not in a list above the form.
- No "Remember me" or social networks: a session lives 30 days.
- Email, not "email or login"; the name is optional, as in the API.
