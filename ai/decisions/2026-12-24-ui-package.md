# What belongs in `@swoosh/ui`, its icons and its colors

Date: 2026-12-24 · Status: accepted

## Context

Both front ends take their components from one package, and Next and Vite compile it in different
ways. The storefront follows its Figma design almost one to one.

## Decision

- `@swoosh/ui` holds every component that knows nothing about the shop, even when one app needs it
  so far.
- The package is used as source, without a build of its own: a bundle could lose the `'use client'`
  borders that Next needs.
- Icons come from `lucide-react` through one component with a name, `Icon`. They need not match the
  design exactly; one is drawn by hand only where Lucide has nothing suitable.
- IBM Plex Sans replaces Pragmatica, the commercial font of the design.
- White text on the orange button stays, as in the design. Its contrast is 2.9 to 1, and about 2 to
  1 under the mouse, where WCAG AA asks for 4.5. The exception covers the orange `Button` and
  `ButtonLink`.
- The same design colors stay in the counter of `IconButton`, white on orange, 2.9 to 1, and in the
  text of the outlined badges on white: 2.9 to 1 in orange, 3.3 in green and 4.0 in red.
- Two colors leave the design since 2026-12-26, when axe began to read the pages in a browser. The
  orange `Badge` is darker, `#c94a00`, and its white text has 4.7 to 1. The grey of small texts is
  `#707070`, 4.6 to 1 on the light grey of a wide product card.
- Small orange texts of the storefront, the labels and links of the address, the orders and the
  promo code, write in `#c94a00` in place of the design's orange. The light background of its blocks
  is `#fafafa`, not `#f9f9f9`: the text on it has 4.5 to 1.
- The menu of the catalog in the storefront writes in the design's orange on white, 2.9 to 1: the
  word Catalog and the burger while it is open, and the link of the open page.
- The border of an empty field, checkbox and radio and the outline of an empty star in `RatingInput`
  keep the color of the design: about 1.45 to 1 on white, where WCAG AA asks for 3. No other look is
  excepted.

Rejected:

- Loading an icon of Lucide by its name: it brings the whole library.
- A browser in the tests, with Storybook's test-runner or Playwright: `axe-core` in jsdom finds what
  the tests need, except the contrast.

## Consequences

- An icon is added to the list of `Icon` before it is used; an unknown name fails the type check.
- The accessibility panel of Storybook keeps reporting the contrast of these looks. Those reports
  are expected; any other one is not.
