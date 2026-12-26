# The card of a product (MY-889)

One card and one grid for every list of products: the catalog (MY-890), the home page, similar
products and favorites.

## Design

Read in Figma: the card variants of the `UI` frame and the catalog frames of 1920, 768 and 360.

| Width     | Columns, gaps      | Photo box | Name    | Price             |
| --------- | ------------------ | --------- | ------- | ----------------- |
| from 360  | 2, 15px, rows 50px | 158 × 165 | 16 / 22 | 18, old one under |
| from 768  | 3, 20px, rows 20px | 226 × 165 | 16 / 22 | 18, old one under |
| from 1200 | 3, 20px, rows 50px | 440 × 445 | 19 / 26 | 19, old one after |

## What a person sees

- The photo, whom the pair is for, the name, the colors, the price and the old price.
- Badges "New", "Hit" and "-20%" in a row on the photo. The top right corner is free for the heart
  of favorites.
- A sold out product has a paler photo and name, and a badge "Out of stock" first.
- Without a ready photo the box says "No photo".
- The whole card leads to `/products/<slug>` through one link, named by the product.
- While the list loads, six blank cards stand in the grid.

## Differences from the design

- No cart button: a pair needs a size first. No dashes of other photos: MY-891.
- The old price is `--color-grey`, not `#999`, which is too faint to read.
- A color has a thin ring, so that a white one is seen.
- "Out of stock" and the look of a sold out card are not in the design.
