# CSS

Plain CSS with CSS Modules (planned, MY-819). No Tailwind, preprocessor, CSS-in-JS or UI kit.

## Where styles live

- One component, one `<name>.module.css` next to it. Class names are camelCase.
- Global styles are only the reset, the fonts and the tokens. The tokens live in `@swoosh/ui`.
- No ids in selectors, no `!important`, no inline `style` for what a class can do.

## Tokens

- Colors, fonts and repeated sizes are CSS variables. The values come from the Figma design.
- A token is added when a component needs it, not in advance. A module does not repeat a raw value
  that has a token.

## Layout

- The design has three widths: 360, 768 and 1920. Base rules are the narrow layout;
  `@media (width >= ...)` adds width. Nothing may break between them.
- `@media`, states and modifiers are nested inside their selector.
- A grid column with content is `minmax(0, 1fr)`: a bare `1fr` grows with its content.

## States

- States come from selectors and attributes: `:hover`, `:disabled`, `[aria-expanded='true']`.
- `:focus-visible` always has a visible style.
- A transition names its properties, never `all`. Motion stops under `prefers-reduced-motion`.
