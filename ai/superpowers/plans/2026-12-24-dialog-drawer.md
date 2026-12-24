# Dialog and Drawer Plan

**Goal:** `@swoosh/ui` has a window over the page and a panel that slides in from the left, both on
the native `<dialog>`. Linear: MY-877.

## Behavior

- The parent holds `isOpen`; `onClose` reports every way of closing: the cross, Esc and the
  backdrop. The backdrop is left to the browser, `closedby="any"`: it needs a press and a release
  there, so a text selection that ends on it closes nothing. A browser without `closedby`, such as
  an older Safari, keeps the cross and Esc. In Firefox on a phone, and in Chrome before 154, the tap
  on the backdrop also reaches the page behind; that is accepted.
- The browser keeps the focus inside a modal `<dialog>` and returns it to the opener on close.
- The page behind does not scroll and does not shift. Long content scrolls inside.
- The content stays in the DOM while the window is closed, so it needs no logic to animate out.
- Nothing moves under `prefers-reduced-motion`.

## Read from the design

- Backdrop: black 90% for a window, 70% for the panel.
- Window: white, square, padding 20, gap 20; from the wide layout padding and gap 40. Title centred,
  medium, `#2c2f30`, 22 px, wide 35 px. Side margins 15 px, from 768 px 78 px. Width 705 px, or 902
  px with `isWide`. Cross 10 px, thin, grey, 20 px from the top and the right.
- Panel: 328 px, full height; the cross is outside it, white at 70%, 11 px right of it, 12 px down.

## Files

- `packages/ui/src/hooks/use-modal/`: opening and closing, shared by both.
- `src/styles/modal.module.css`: the scroll lock and the fade of the backdrop, taken with
  `composes`.
- `src/components/dialog/`, `src/components/drawer/`: markup, styles, tests, stories.
- `src/types/`, `src/constants/`: props and the label of the cross.
- `src/utils/scrollbar/`: the width of the scrollbar, padded to the page while it is locked, so
  nothing shifts and the backdrop covers the whole width. `scrollbar-gutter` would leave a light
  strip beside the backdrop.
- `src/tests/utils/dialog/`: `showModal` and `close` for jsdom, which has neither.
- Docs: `ai/map.md`, the README of the package, `ai/rules/react.md`.

## Order

1. `Dialog` with the hook, the shared styles and the test stub: tests first, then stories.
2. `Drawer`.
3. Docs.

**Check:** the checks of `AGENTS.md`; Storybook at desktop width, 768, 390 and 360 px: the three
ways of closing, a selection that ends on the backdrop, Tab, the returned focus, a page with a
scrollbar behind, long content, reduced motion.
