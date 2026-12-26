# Catalog menu

Spec: `ai/superpowers/specs/2026-12-26-catalog-menu-design.md`.

## Files, in `apps/web/src`

- `shared/layout/components/catalog-menu/`: the menu; inside it `catalog-dropdown/` (from 1200px),
  `catalog-drawer/` (narrower) and `menu-links/`.
- `shared/layout/components/header/` and `page-shell/`: a `catalogMenu` slot.
- `shared/layout/constants/navigation.constants.ts`: the links of the menu.
- `features/categories/components/categories-menu/`: reads the categories and gives them to the
  menu. `app/layout.tsx` passes it into the slot.

## Choices

- `shared` does not import a feature, so the feature fills a slot of the header. Without the slot,
  as on `global-error`, and while it loads, the header has the menu without categories.
- From 1200px the menu is a `popover`: Esc, the click outside and the return of the focus are the
  browser's. Anchor positioning puts it under the button.
- It closes when the focus leaves it, so no link of the header is followed with the menu open.
- Narrower it is the `Drawer` of `@swoosh/ui`, and the categories are its `Accordion`.

## Order and tests

1. The menu: its links with categories and without, closing by a link and by the focus.
2. The header: the slot and what stands there without it.
3. `CategoriesMenu`: with categories and with an API that does not answer.
4. In the browser at 1920, 768 and 360: the design, the keyboard, long names, the API unreachable.
