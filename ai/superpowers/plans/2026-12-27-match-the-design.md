# Match the design (MY-923)

The pages are compared with the screenshots of the design at 1920, 768 and 360 px, with their
windows and states. Small differences are fixed here, large ones become tasks, the differences on
purpose go to `ai/design-differences.md`.

## Fixes

1. Buttons: the text of a button stretched by a taller neighbour sits at its top. `Button` of
   `@swoosh/ui` centres its label. The two buttons of the status pages get one height, as the ones
   of the payment page have.
2. The empty cart, favorites and order history become one `EmptyState` of the shared components,
   then its icon grows to the size of the design. The titles of the cart and the favorites take the
   look of a level 2 heading (22 px, from 1200 px 35 px).
3. Home page: the articles slider gets the position line of the design under its slides. `Slider`
   gets custom properties for the place, size and colors of its dashes; its defaults stay.
4. From 1200 px the headings of the account sections and of the block beside the sign-in and
   registration forms are 28 px with a line of 32 px: one class in the shared styles.
5. The 404 page gets the search of the catalog and keeps one button, to the home page.

## Checks

Screenshots before and after with Playwright scripts kept outside the repository; all inner links
are requested; `pnpm verify`.
