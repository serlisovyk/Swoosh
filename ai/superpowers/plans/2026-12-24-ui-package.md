# UI Package Plan

**Goal:** `packages/ui` gives both front ends the same button, link button and icon, and Storybook
shows them. Linear: MY-822. Spec: `ai/superpowers/specs/2026-12-22-monorepo-base-design.md`,
"`@swoosh/ui`".

## Read from the design

Frame UI, by opening its nodes; nothing was changed there.

- Black: label `#1e1e1e`, square `#000`; hover swaps them. Orange: `#ff6915` and `#fb5a00`; hover
  `#ff9315` and `#fb7800`. Outline: white, black text, a 1 px `#1e1e1e` border; hover is filled with
  `#1e1e1e`, white text.
- Black and orange: 65 px high, label padding 23 and 45, 16 px medium; the square is 65 px wide. On
  hover the label is 80% opaque. The one with a bag has a side padding of 25; here it keeps 45.
- Outline, measured on the picture: 48 px high, side padding 20, 13 px medium capitals, no icon.
- The hover colors have no style of their own, so they get tokens of their own here.

## Files

- `packages/ui/package.json`: the entry is the source, `./tokens.css` holds the tokens and
  `./fonts.css` the font files. `dev` starts Storybook on 6006, `build-storybook` writes it to
  `dist`, which git and Stylelint already ignore. `tsconfig.json`, `jest.config.ts`, `README.md`.
- `src/styles/tokens.css`: the colors above, white and `--font-family`. The family is
  `var(--font-ibm-plex-sans, 'IBM Plex Sans')`: the storefront sets that variable with `next/font`,
  the others load the family itself. `src/styles/fonts.css`: weights 400, 500 and 700 from the files
  in `src/fonts`.
- `src/components/icon/`: `Icon` with a `name` from one list, `arrow-right` and `shopping-bag`. Size
  and line width are two constants.
- `src/components/button/`: `Button`, `ButtonLink` and what both render inside. `ButtonLink` takes
  the link component through `as`; it must accept a string `href`.
- `src/types/`, `src/constants/`, `src/utils/`: what the components need besides their markup.
- `src/tests/utils/`: `findViolations`, axe-core without the contrast rule.
- `.storybook/`: Vite with React Compiler, as in the admin panel, and the accessibility panel.
- `apps/web`: the font in `layout.tsx`, tokens and body font in `globals.css`, a `ButtonLink` with
  Next's `Link` on the page. `apps/admin`: the same button on its page, `globals.css`.
- Root: catalog versions, React and accessibility rules of Oxlint for `packages/ui`.
- Docs: map, stack, `react.md`, the READMEs, the base spec, a decision record for what belongs in
  `ui`, the icons and the contrast of the orange button.

## Added to the design

- Disabled: half transparent, no hover.
- Keyboard focus: a white and a black ring, so it is seen on any background.

## Order

1. The package with `Icon` and the accessibility helper.
2. `Button`, then `ButtonLink`.
3. Storybook.
4. The storefront, then the admin panel.
5. Docs.

Tests come first in 1, 2 and 4: name and role, click, disabled, link through `as`, hidden icon, no
violations. That an unknown icon name fails the type check is tried by hand.

**Check:** the checks of `AGENTS.md`; both apps and Storybook in development and built, at 360, 390,
768 px and desktop, by mouse and keyboard; a temporary second page shows that `ButtonLink` navigates
without a reload; a change in `ui` rebuilds the apps instead of taking them from the cache.
