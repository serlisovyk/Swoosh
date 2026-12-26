# Color and size (MY-894)

A person buys one pair of one color and one size, so the page of a product lets them choose, shows
what is sold out and does not let choose it. It adds to
[the page of a product](2026-12-26-product-page-design.md).

## What a person sees

- Under the description, in place of the colors of the card: the colors to choose from, with the
  name of the chosen one. The chosen color has a ring.
- The sizes (EU) of the chosen color, the smallest first. A sold out size is grey, can not be chosen
  by mouse or keyboard, and a screen reader says "sold out" after it.
- At first the chosen color is the first one that has a size in stock, or the first one, and no size
  is chosen. The choice is not in the address. The photos do not change with the color.
- On another color the chosen size stays if that color has it in stock, otherwise no size is chosen.
- When every size of every color is sold out, "Sold out" stands in place of the sizes.
- A product withdrawn from sale shows its colors as before, without a choice and without sizes.
- "Size guide" opens a window: how to measure a foot and a table of foot length, EU and US.

## Differences from the design

- No quantity, no cart button and no "Choose a size" hint: the cart is MY-907.
- The table has one size per row at every width, as at 360 and 768; the desktop design turns it.
