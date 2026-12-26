# Color and size (MY-894)

[Spec](../specs/2026-12-26-color-and-size-design.md)

## Choices

All in `apps/web/src/features/product`.

- **Request:** `colors.sizes` also gives `id` and `size`; the API gives them sorted.
- **State:** `hooks/use-product-choice` keeps the name of the color and the number of the size and
  gives `color`, `size`, `chooseColor`, `chooseSize`, which the cart (MY-907) will take.
- **Parts:** `ProductChoice` is the only new client part that `ProductSummary` places. It holds the
  colors, the sizes and `SizeGuide`, a `Dialog` with the table from a constant.
- **Semantics:** native radios in a `fieldset` with a `legend`; a sold out size is `disabled`.

## Order

Each step with its test first.

1. The request, the hook and the choice of a color and a size; the skeleton.
2. The size guide.
3. The spec of the product page.

## Check

`pnpm verify`. The local API with its demo data, by curl on a production build.
