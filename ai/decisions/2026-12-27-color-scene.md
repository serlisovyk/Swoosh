# The first screen lets a visitor pick a color, not turn slides

Date: 2026-12-27 · Status: accepted

## Context

The first screen of the Figma design is a slider of three offers. All three showed one photo, and
the design has no others. The author wanted a first screen that belongs to this shop and is not one
more slider.

## Decision

- One runner in three colors. Choosing a color changes the shoe and the background, on a phone as on
  a wide screen.
- The colors are radio buttons and the look is CSS over `:has(:checked)`. It works before JavaScript
  and adds none to the page.
- The white header of the design stays above it.

Rejected:

- A poster with the name of the shop behind a shoe, and three doors to three collections: the other
  two mockups. The author chose this one.
- State in React: it does the same with more code in the browser.

## Consequences

- The home page differs from the design here on purpose.
- A new color needs a photo with a transparent background, a line in the constants and its colors in
  the CSS.
- A browser without `:has` shows the background of the first color and no shoe. The styles of the
  site need a newer browser anyway.
