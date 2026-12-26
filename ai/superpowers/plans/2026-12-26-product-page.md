# The page of a product (MY-891)

[Spec](../specs/2026-12-26-product-page-design.md)

## Choices

- **Feature:** `apps/web/src/features/product`, which exports `ProductScreen` and takes the parts of
  the card from `@/features/products`. Inside that feature the index of the cards would load the
  request of the page into every list of products.
- **Route:** `app/products/[slug]/page.tsx` passes `params` on; it is read under `Suspense`. A real
  status 404 would need a Proxy that asks the API before every page: not done, as in the catalog.
- **Request:** `api/` reads `product(slug)` with `use cache`. A product that the API does not find,
  and an address that it refuses, call `notFound()` there.
- **Parts of the card:** badges, price, colors and photo take only what they show, so both a card
  and a product fit them. The photo takes the `sizes` of its place.
- **Gallery:** the only new client component. The chosen photo is its state.
- **Ready photos:** those with copies, as on the card.

## Order

Each step with its test first.

1. Props of the parts of the card.
2. `graphql/product.graphql` and `api/`.
3. `ProductGallery`.
4. `ProductCharacteristics`, `ProductContent`, `ProductScreen` with its skeleton, the route.
5. `ai/map.md` and `apps/web/README.md`.

## Check

`pnpm verify`. The local API with its demo data, by curl on a production build: the product in the
HTML, the status of an unknown address, the API unreachable.
