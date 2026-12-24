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
  `ButtonLink` only.

Rejected:

- Loading an icon of Lucide by its name: it brings the whole library.
- A browser in the tests, with Storybook's test-runner or Playwright: `axe-core` in jsdom finds what
  the tests need, except the contrast.

## Consequences

- An icon is added to the list of `Icon` before it is used; an unknown name fails the type check.
- The accessibility panel of Storybook keeps reporting the contrast of the orange button. That
  report is expected; any other one is not.
