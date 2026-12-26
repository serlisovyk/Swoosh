# Contacts page (MY-917)

[Spec](../specs/2026-12-26-contacts-page-design.md).

## Choices

- A feature `contacts`; `getDelivery` and `SOCIAL_NETWORKS` come from the roots of `delivery` and
  `shared/layout`.
- The tabs are the `framed` `Tabs` of `@swoosh/ui`; the fields are its `line` fields.
- The shops are an async component under `Suspense`, as on the delivery page.
- The icons of the networks are light: the page darkens them with a filter, not with a second file.

## Order

1. The screen, the shops in tabs, the map in `public/contacts`, the route.
2. The mutation, the checks and the form with its card of thanks.
3. `ai/map.md`, `apps/web/README.md`.

## Tests

- `ShopContacts`: the tabs and the links, an address that needs encoding, no shops.
- `ContactForm`: empty, too long and wrong values, what is sent with the captcha, the card, the next
  visit, a refusal with the text kept, too many tries, a double press.
- `ContactsScreen`: the headings before the API answers.

## Check

`pnpm verify`, the page on port 3217 and one request to the running API.
