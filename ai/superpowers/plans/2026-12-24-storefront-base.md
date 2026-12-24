# Storefront Base Pages Plan

**Goal:** every page of the storefront has a common shell and width; an unknown address and a crash
have their own screens. Linear: MY-885.

## What a person sees

- The first Tab shows "Skip to content"; Enter moves the focus to `main`.
- Content is at most 1360 px wide, with 15 px at the sides, 25 px from 768 px.
- An unknown address answers 404: "Error / Page not found", a text, links to the home page and the
  catalog, and large "404" digits. Without the sneaker photo (not ours to publish) and without the
  search field (there is no search yet).
- A crash inside a page shows "Something went wrong" with "Try again", which renders the page again
  without a reload, and a link home. A crash of the root layout shows the same screen.

## Files, in `apps/web/src`

- `app/`: only thin files. `layout`, `page`, `not-found`, `error` and `global-error` show a screen
  of a feature inside the shell.
- `shared/layout/page-shell/`: skip link and `main`. The header goes before `main` and the footer
  after it, with MY-887.
- `shared/styles/container.module.css`: width and side paddings, taken with `composes`.
- `shared/config/`: `ROUTES`, the addresses of pages, which features will link to as well.
- `features/status-pages/`: the screens of 404 and of an error, with the styles they share.
- `features/home/`: the placeholder of the home page.
- The alias `@/` for `src`, in `tsconfig.json` and the Jest config.

In `packages/ui`: `Heading` with the levels 1 to 3 and the uppercase look; the title of `Dialog`
uses it. Both apps take the font from `@swoosh/ui/fonts.css`.

| Look      | 360 and 768 | From 1200 |
| --------- | ----------- | --------- |
| Level 1   | 25 / 31     | 45 / 48   |
| Level 2   | 22 / 29     | 35 / 44   |
| Level 3   | 19 / 27     | 19 / 27   |
| Uppercase | 24 / 32     | 42 / 50   |

## Order

1. `Heading` and the font.
2. The shell, the width and the alias.
3. The 404 page.
4. The error screens.
5. Docs: a decision record, `ai/map.md`, `ai/rules/react.md`, the README of the app.

Each part comes with its tests first.

**Check:** the checks of `AGENTS.md`; the built site in a browser at 360, 390, 768 and 1920 px
without sideways scroll; the 404 status; the skip link by keyboard; both error screens with a
throwing probe that is removed afterwards.
