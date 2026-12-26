# Cart of the storefront

MY-907. Spec: [storefront cart](../specs/2026-12-26-storefront-cart-design.md).

## How the data moves

- `features/cart` reads `cart` in the browser (`ssr: false`), so pages stay static.
- All changes go to the API one after another through one promise chain, so a late answer cannot
  overwrite a newer cart. The answer of each is written into the query `cart` in one place.
- A line shows the chosen number at once and sends it 400 ms after the last press, or at once when
  the page is left. A change of a line that is gone by its turn is dropped.
- The header icon, which is on every page, reads the cart again when the signed-in user changes.
  `features/auth` knows nothing about the cart.

## Order

1. The query, the header icon with its count (a `cartLink` slot of `PageShell`, filled by
   `app/layout.tsx`), the refresh for another user.
2. `/cart`: states, lines, quantity, remove, clear, errors.
3. The purchase block of the product page: `AddToCart` of `features/cart` inside `ProductChoice`;
   the price stays a server component, passed as its children.
4. Map and README.

## Check

Tests of each behavior of the spec, written first; `pnpm verify`; the built app on port 3207 against
the running API.
