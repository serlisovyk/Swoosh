# The card of a product (MY-889)

[Spec](../specs/2026-12-26-product-card-design.md)

## Choices

- **Folder:** `apps/web/src/features/products`. The other screens take the card from its `index.ts`.
- **Photo:** `next/image`, as the React rule says, with a `loader` that gives one of the ready
  copies of the API, so nothing is compressed twice. A plain `<img>` is refused by
  `next(no-img-element)`. A loader is a function, so `ProductPhoto` is a client component.
  `next.config.ts` sets the widths of `next/image` to those of the copies, 360, 768 and 1920: the
  `srcset` then tells the truth and a phone takes the small one.
- **Name:** a paragraph with the link, not a heading: the level depends on the list around it.
- **Heart:** no prop yet, only the free corner.

## Order

1. `ROUTES.PRODUCT` in `shared/config/routes.config.ts`.
2. `features/products`: `graphql/product-card.graphql` (fragment on `CatalogProduct`), `types`,
   `utils/pick-photo-url` (test first).
3. `ProductPhoto`, `ProductCard` with `ProductBadges`, `ProductColors` and `ProductPrice` (tests
   first).
4. `ProductGrid` and `ProductGridSkeleton` (tests first).
5. A row of `ai/map.md`.

## Check

`pnpm verify`. A temporary page with every look and the products of the local API, at 1920, 768, 390
and 360 px: layout, the file of each photo, keyboard, console. The page is removed.
