# CSS

Plain CSS with CSS Modules. No Tailwind, preprocessor, CSS-in-JS or UI kit.

## Where styles live

- One component, one `<name>.module.css` next to it. Class names are camelCase. Its stories take
  their classes from the same file.
- What different components share, such as the focus ring, is a class of a module in `src/styles` of
  `ui`, taken with `composes` through the alias: `from '@ui/styles/interaction.module.css'`. Vite
  does not read `tsconfig.json` for `composes`, so its two configs name `@ui/styles` as well.
- A component of the storefront takes a shared class from the index:
  `import { longText } from '@/shared/styles'`. In `composes` the file is named: CSS cannot read an
  `index.ts`.
- `composes` names every file through an alias, one of the same feature too:
  `from '@/features/product/styles/choice.module.css'`, never `'../../../styles/…'`. The linter
  checks it.
- A class in `composes` that its file does not have is no error, the style is only missing: check
  the name.
- Global styles are only the reset, the fonts and the tokens. The tokens live in `@swoosh/ui`.
- No ids in selectors, no `!important`, no inline `style` for what a class can do.

## Tokens

- Colors, font sizes, weights, line heights, radii, borders and durations are CSS variables. The
  values come from the Figma design. A size that only one component has, such as its padding, is a
  variable at the top of that component: `--button-padding`.
- A token is added when a component needs it, not in advance. A module does not repeat a raw value
  that has a token.
- No `font` shorthand: each property is written on its own.

## Layout

- The design has three widths: 360, 768 and 1920. Base rules are the narrow layout;
  `@media (width >= ...)` adds width. Nothing may break between them.
- The layout of 1920 starts at 1200px, where its columns fit.
- `@media`, states and modifiers are nested inside their selector.
- A grid column with content is `minmax(0, 1fr)`: a bare `1fr` grows with its content.

## States

- States come from selectors and attributes: `:hover`, `:disabled`, `[aria-expanded='true']`.
- `:focus-visible` always has a visible style. Only `main` has none: it is where the keyboard starts
  on a new page, not something to press.
- A transition names its properties, never `all`. Motion stops under `prefers-reduced-motion`.
