# Promo codes in the panel: plan

MY-1013, after the [design](../specs/2026-12-31-admin-promo-codes-design.md). The API follows the
journal of categories and the guest requests; the panel follows the categories (the form), the blog
(the list) and the orders (the guest).

## Order of work

Each step starts with its test and is one commit.

1. API: the journal section `PROMO_CODES`, its actions and fields, their migration, and in the panel
   their words, values and links.
2. API: creating and changing a code write their entry in the transaction of the change; the change
   locks the row.
3. API: `setPromoCodeActive`.
4. API: `guestPromoCodes`.
5. Panel: reading and writing a price moves from the products to `shared`.
6. `@swoosh/forms`: `FIELD_TYPE.DATE_TIME`.
7. `@swoosh/ui`: the icon `ticket-percent`.
8. Panel: `features/promo-codes`, `pages/promo-codes-page`, the route, the menu: the list.
9. Panel: the form.
10. Panel: switching off and on.
11. `apps/web/e2e/panel-promo-codes.e2e.spec.ts`.
12. Docs that became wrong.

## Choices

- The end stays a text of the field, in the local time of the browser. A text equal to the one made
  from the saved end sends the saved end, seconds included.
- A date typed without its time has no value in the browser, so it would be saved as "no end". The
  field of `@swoosh/forms` refuses it.
- The field of the discount that is not chosen is left out of the check by `visibleWhen`.
- After a creation the list is read again and opens on its first page, where the new code is. A
  change and a switch update their row from the answer.
- `guestPromoCodes` has the limit of the other public lists of the panel.

## Tests

- API: `tests/integration/sales/promo-codes`: the journal, the switch, the guest, the access.
- Forms: the date field. Panel: `features/promo-codes/**/*.spec.ts(x)`, the menu, the journal words.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px as an
administrator, a manager and a guest.
