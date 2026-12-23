# Own components, toasts and sliders included

Date: 2026-12-23 · Status: accepted, not built

## Context

The storefront follows its Figma design almost one to one. Ready components would have to be
restyled, and `@swoosh/ui` is a part of the portfolio.

## Decision

- Components are written in `@swoosh/ui` on top of what the browser offers, such as `<dialog>`.
- A toast is our own component in `@swoosh/ui`, used by both front ends.
- Sliders are built with CSS `scroll-snap`; we add only the arrows and the dots.

Rejected:

- `sonner` for toasts: it would work, but the author wants our own component here too.
- A slider library, such as Embla: swiping already works in the browser.
- Headless kits, such as Radix: the author wants to build the behavior too, not only the look.

## Consequences

- Keyboard and screen reader support is our work. A select and a price range with two handles take
  the most of it.
- A toast tells the result of an action or a general failure. An error of a field stays under the
  field.
- `scroll-snap` has no endless loop. If the design needs one, the choice is made again for that
  slider.
