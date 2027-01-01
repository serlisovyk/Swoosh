# The data of the shop on the site: plan

MY-1020, after the [design](../specs/2027-01-01-shop-data-on-the-site-design.md). The reads follow
`features/delivery`: a cached function in `api/` and `readOrNothing`.

## Order of work

Each step starts with its test and is one commit.

1. `shared/apollo`: `fetchWithTimeout` sends `cache: 'no-store'`.
2. `features/delivery`: a courier with a price or a sum of 0 is free.
3. `features/contacts`: the query `ShopContacts`, `api/`, the pure `toPhoneLink`; the contacts page.
4. `FooterContacts` moves to `features/contacts`; `PageShell` and `Footer` take it as a slot.
5. `features/contacts`: `WriteToUs`, used by the pages "About us" and "Privacy policy".
6. `packages/shared`: remove `SHOP_PHONE`, `SHOP_EMAIL`, `PICKUP_SHOPS`.
7. `apps/web/e2e/footer.e2e.spec.ts`.
8. Docs that became wrong.

## Choices

- `getShopContacts` stays inside `features/contacts`: everything that shows a phone or an email is a
  component of that feature, so its index exports components only.
- The footer waits under `Suspense` with nothing in its place: its height is not known, and it lies
  below the page.
- "About us" and "Privacy policy" show the words about the contacts page while they wait: they are
  as long as the sentence with the address, so the text hardly moves.
- The footer shows what it could read: the shops and the contacts are two requests.

## Check

`pnpm verify`, the integration and browser tests; by hand a build with the API off and on, the API
stopped after the start, and a second build after a change of a shop.
