# Icons, Icon Button and Badge Plan

**Goal:** `@swoosh/ui` has the icons of the design, a square button with an icon and a counter, and
the badges of a product card and of an order status. Linear: MY-875.

## Read from the design

- Badge, filled: padding 10, 32 px high, 11 px medium capitals, line 12, white on black `#000`, blue
  `#4070bc`, purple `#603fbc` or light orange.
- Badge, outlined: 34 px high with a 1 px inner border, padding 5 and 12, a dot of 5 px, a gap of 9,
  11 px medium capitals, line 24, white. Border, dot and text are green `#11a342`, red `#f81d2a` or
  light orange.
- Icon button: a square of 70 px, a black icon on white; under the mouse the colors swap. Counter: a
  light orange circle of 16 px, white bold 9 px digits, 3 px above and beside the button. It does
  not change under the mouse.

## Choices

- `Icon` takes the names of Lucide. `handbag-check` is drawn with `createLucideIcon`: `handbag`, the
  bag of Lucide with the handle on top, with a check in it.
- `isFilled` is allowed for `heart` and `star` only.
- `IconButton` and `IconButtonLink` require `aria-label`. The caller puts the count into it, so the
  digits are hidden from screen readers. More than 99 reads `99+`; 0 shows no counter.
- `Badge` has one `variant`: `black`, `blue`, `purple`, `orange`, `orangeOutline`, `greenOutline`,
  `redOutline`.
- The focus ring and the color transition move to `src/styles/interaction.module.css`, which the
  buttons take with `composes`.

## Files

- `packages/ui/src/components/`: `icon/`, `icon-button/` with `icon-button-content/` and
  `icon-button-link/`, `badge/`.
- `src/constants/`, `src/types/`, `src/utils/`: what they need besides markup.
- `src/styles/`: `interaction.module.css`, new tokens.
- Docs: `ai/decisions/2026-12-24-ui-package.md` (contrast), `ai/rules/css.md` (the shared module),
  the README of the package.

## Order

1. The shared focus ring and transition.
2. The icons, then the filled look.
3. `IconButton`, then `IconButtonLink`.
4. `Badge`.
5. Docs.

Each component comes with its tests first and its stories.

**Check:** the checks of `AGENTS.md`; that a button without a name, an outline that the design does
not have and a filled search icon fail the type check, by hand; Storybook at 390 px and desktop, by
mouse and keyboard.
