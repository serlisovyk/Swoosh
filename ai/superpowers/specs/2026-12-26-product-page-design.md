# The page of a product (MY-891)

Where a person decides whether to buy the pair. Its address is `/products/<slug>`.

## What a person sees

- Breadcrumbs: home, Catalog, the category, the name.
- The photos: a large one, and under it small ones that choose what the large one shows. From 768px
  they stand in two columns, below that in one row that scrolls sideways. One photo has no small
  ones. A photo without copies is not shown; without any photo the box says "No photo".
- The badges of the card on the large photo.
- The name, the description cut to three lines with the link "Full description", the choice of
  [a color and a size](2026-12-26-color-and-size-design.md), the price and the old price.
- A product withdrawn from sale shows its colors, "No longer on sale" in place of the price, and no
  badges.
- Tabs "Description", "Characteristics" and ["Reviews"](2026-12-26-product-reviews-design.md). The
  characteristics are gender, colors, country, material, category, release year. A row without a
  value is left out.
- From 768px two columns, photos on the left. The tabs stand under both, from 1200px in the right
  column.

Name, price and description are in the HTML that the server sends.

## Without data

- While the product is read, blank boxes stand in the places of the photo and the text.
- An address of no product, or one that no product can have, shows the 404 page. It answers with
  status 200 and `noindex`: the status is sent before the product is read.
- When the API cannot be read, the page says "The product could not be loaded."

## Differences from the design

- No quantity and no writing of a review: their tasks add them.
- No "Warranty" row: the API has no such field.
