# @swoosh/ui

Design tokens and components of Swoosh Store, used by the storefront and the admin panel.

```tsx
import { Button, ButtonLink } from '@swoosh/ui'
import '@swoosh/ui/tokens.css'
```

`ButtonLink` is a plain `<a>`. The link of a router is passed in: `<ButtonLink as={Link} href="/">`.

The package has no build: Next and Vite compile its source together with the app.

## Font

The components use IBM Plex Sans. Its files lie in `src/fonts`: Latin and Cyrillic, weights 400, 500
and 700, taken from Fontsource 5.3.1. An app either imports `@swoosh/ui/fonts.css`, or loads the
font itself and puts the family into `--font-ibm-plex-sans` on `<html>`, as the storefront does with
`next/font`.

## Commands

Run them here.

- `pnpm dev` starts Storybook on <http://localhost:6006>. A taken port is an error.
- `pnpm build-storybook` writes Storybook to `dist`; `pnpm build` in the root does it too.
- `pnpm typecheck` and `pnpm test` check the package.

Storybook writes `.storybook/storybook.lock` itself; it is committed and not edited.
