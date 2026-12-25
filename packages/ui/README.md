# @swoosh/ui

Design tokens and components of Swoosh Store, used by the storefront and the admin panel.

```tsx
import { Button, ButtonLink } from '@swoosh/ui'
import '@swoosh/ui/tokens.css'
```

`ButtonLink` and `IconButtonLink` are a plain `<a>`. The link of a router is passed in:
`<ButtonLink as={Link} href="/">`.

The number of the counter of `IconButton` is hidden from screen readers, so the label of the button
holds it: `Cart, 7 items`.

`Button` with `isLoading` shows a `Spinner` in place of its icon, or of its text when it has none,
and keeps its size, its name and the focus. Clicks do nothing meanwhile. `Skeleton` is a grey
placeholder; its `className` gives it a size.

`Dialog` and `Drawer` are opened by their `isOpen`. `onClose` is called when a person closes one: by
the cross, by Esc or, in a browser with `closedby`, by the backdrop. Their content stays in the page
while they are closed. jsdom has no `showModal`: the tests of the package add it with
`installDialogStubs`.

`Input`, `Textarea`, `PasswordInput` and `PhoneInput` show their `label`, a mark when they are
`required` and their `error` under them. `variant="line"` puts the label inside the field, from
where it rises; it is not made for date types. `className` goes to the root of the field, every
other prop to the real input. A form that shows its own errors sets `noValidate`, or the browser
speaks first. `PhoneInput` removes spaces, `+`, brackets and hyphens as they are typed; a value set
through `ref` or `value` is left as it is.

The page `Icon` of Storybook shows every icon with its name.

The package has no build: Next and Vite compile its source together with the app.

## Font

The components use IBM Plex Sans. Its files lie in `src/fonts`: Latin, weights 400, 500 and 700,
taken from Fontsource 5.3.1. Both apps load it with `@swoosh/ui/fonts.css`.

## Commands

Run them here.

- `pnpm dev` starts Storybook on <http://localhost:6006>. A taken port is an error.
- `pnpm build-storybook` writes Storybook to `dist`; `pnpm build` in the root does it too.
- `pnpm typecheck` and `pnpm test` check the package.

Storybook writes `.storybook/storybook.lock` itself; it is committed and not edited.
