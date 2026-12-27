# Collections of the home page (MY-897)

Under the advantages the home page shows pairs to start from, in three collections.

## What a person sees

- "New arrivals", "Best sellers" and "On sale", in this order. Each has the link "View all" to the
  section of the catalog with the same condition, arrows and cards.
- A collection holds up to 12 of the newest such pairs. A sold out pair is not among them.
- "On sale" has wide cards: the photo on the left and the text on the right, from 768px; under 768px
  the photo is above.
- While a collection is read, blank cards stand in its place.
- A collection that is empty, or that the API cannot give, is not shown at all, heading included.
  The others work.
- A failed read is not kept: with the API back, the next visit shows the collections, also on a site
  that was built without the API.

## Differences from the design

- What stands between and after the collections is in
  [the lower part of the home page](2026-12-27-home-banners-design.md).
- No heart and no bag on the cards.
- The row is cut at the edge of the content column, not at the edge of the window.
