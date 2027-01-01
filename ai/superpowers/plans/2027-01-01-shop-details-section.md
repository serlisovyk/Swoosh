# The section "Shop details": plan

MY-1021, after the [design](../specs/2027-01-01-shop-details-design.md). It follows the staff and
categories sections: the same parts in the panel.

## Order of work

Each step starts with its test and is one commit.

1. The limits of the phone, the address and the hours move from the API to `@swoosh/shared`.
2. `@swoosh/ui`: the icon of a shop for the menu.
3. Panel: `features/shop-details`, `pages/shop-details-page`, the route, the menu, the contacts.
4. Panel: the prices of delivery with the line under them; `UnsavedGuard` over both forms.
5. Panel: the table of the shops and the dialog of a new one and of a change.
6. Panel: closing with its question, opening again, the last open shop.
7. Panel: the entries of the journal lead to the page.
8. `apps/web/e2e/panel-shop-details.e2e.spec.ts`.

## Choices

- One query reads the three blocks, `network-only`: a form takes its values once, so it must not
  start from an old copy of the cache.
- A form keeps what was saved last and compares with it; the answer of the change replaces it.
- A failed read after a change of a shop shows its message and keeps the page, so nothing typed in a
  form is lost.
- `RecordSection` of `shared/record` is the block with a title. `TitledTable` of the staff does not
  fit: it has no place above the table and loads its own rows.
- `toSumInCents` in `shared/utils/price`: a sum from 0 to the largest price, for the prices of the
  delivery and of a product.

## Tests

- Shared: the pattern of the phone.
- Panel: `features/shop-details/components` for the blocks, the dialog, closing, the guest and the
  manager; the line and the sum as pure functions; the menu and the journal links.
- Browser: a price and a closed shop, read back from the API and put back.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px.
