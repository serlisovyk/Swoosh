# Range slider (MY-883)

One `RangeSlider` in `@swoosh/ui` for the price filter of the catalog (MY-892).

## Design

Read in Figma, frames "Результаты поиска" and the catalog at desktop width; the narrow frames show
no fields. In a row: the label with a colon, a 175px track (2px, `#dfdfdf`), the filled part
(black), white handles of 10px with a 2px black border, then two underlined fields with a dash
between them. The track takes `--color-light-grey`; the fields take `--font-size-medium` instead of
15px.

## Props

`label`, `min`, `max`, `step` (1), `value` and `defaultValue` as `{ from, to }`, `formatValue`,
`className`, `onValueChange` (the range is changing) and `onValueCommit` (the range is chosen).

## Behavior

- Two native range inputs lie on each other. A handle stops at the other one. At one edge the handle
  that can still move is on top. Close together elsewhere, the left half of the circle pulls the
  lower handle and the right half the upper one.
- `onValueCommit` comes from the native `change` event of a handle (React's `onChange` is the
  `input` event) and from a field on blur or Enter. An unchanged range is not reported.
- A field shows the formatted number, and digits only while it has the focus. A typed number is
  pulled to the limits and to the other end on blur or Enter; an empty field keeps the old number.
- `value` is the chosen range: the component keeps the moves made since, and drops them when `value`
  changes. So a parent that keeps it in an address needs no state of its own. A value equal to the
  moved range is an echo of `onValueChange` and drops nothing.
- With `min` equal to `max` both handles stand at the start.

## Files

`utils/range`, `types/range-slider.types.ts`, `hooks/use-range-slider.ts`,
`hooks/use-range-field.ts`, `components/range-slider` with `range-handle` and `range-field`.

## Checks

Tests of the pure functions and of the component with `findViolations`; every story in a real
browser at 1280, 768, 390 and 360 by mouse, touch and keyboard; `pnpm verify`.
