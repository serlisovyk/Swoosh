# Similar products (MY-895)

[Spec](../specs/2026-12-26-similar-products-design.md)

## Choices

- **Row:** `ProductSlider` in `features/products` (heading, products, address of "View all"), on the
  `Slider` of `@swoosh/ui`, so that the home page takes it.
- **Block:** `SimilarProducts` in `features/product`, beside the product in `ProductScreen`, so that
  its lines cross the window. It reads the product and then `getProducts` of `features/catalog`: no
  new request or function.
- **Category:** the list takes `categoryIds`, so the request of the product also asks the `id`.
- **Count:** 13 asked, the current product dropped, 12 shown at most.

## Order

Each step with its test first.

1. `ProductSlider`.
2. The `id` of the category, `SimilarProducts`, `ProductScreen`.
3. The spec of the product page.

## Check

`pnpm verify`. The local API with its demo data, by curl on a production build: the block in the
HTML, without the current product.
