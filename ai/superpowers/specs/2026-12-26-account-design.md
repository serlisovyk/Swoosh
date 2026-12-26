# Account menu, profile and password (MY-904)

What a person sees. The answers of the API are in the specs of
[the profile](2026-12-23-profile-design.md), [the email change](2026-12-24-email-change-design.md)
and [the confirmation](2026-12-23-email-confirmation-design.md).

## Menu

- Items: My account, Edit profile, My orders, My address, Favorites, Change password, Log out. A
  page that does not exist has none.
- The open page is marked, `aria-current`; on the page of an order it is My orders
  ([orders](2026-12-26-storefront-orders-design.md)).
- From 1200px a column stands left of every page of the account.
- From 768 to 1199px tiles stand above the content, without "My account".
- Below 768px an inner page has the button "Open account menu", which opens the column in a drawer
  from the left. A choice closes it.
- On `/account` the tiles stand under the greeting at every width, and the column beside them from
  1200px.
- The menu shows before the answer about the session; only the content waits.

## Pages

- `/account`: the greeting, the tiles and, while the email is not confirmed, a notice with "Send the
  letter again". The result is a toast. Nothing is blocked.
- `/account/profile`: name and phone with their present values. An empty field clears the value.
  "Cancel" brings the present values back. A saved name is seen everywhere at once.
- The same page, a second panel: the present email, a new one and the current password. A toast says
  that a letter went to the new address and the present email stays until the link is opened.
- `/account/password`: the current password, the new one twice. Success empties the form and says
  that the other devices are signed out.

## Errors

- Simple rules are checked before the request; the errors of the API stand under the same fields. A
  wrong current password stands under its field. The passwords of a refused form are emptied.
- Other refusals are announced above the button.

## Differences from the design

- No last name: the API has one name. The email changes in a panel of its own.
- "Cancel" on the profile, which the design lacks. No asterisk on the name and the phone, both
  optional.
