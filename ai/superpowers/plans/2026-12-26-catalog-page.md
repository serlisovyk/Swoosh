# The page of the catalog (MY-890)

[Spec](../specs/2026-12-26-catalog-address-design.md)

## Choices

- **Feature:** `apps/web/src/features/catalog`; it exports `CatalogScreen`.
- **Routes:** `app/catalog/page.tsx` and `app/catalog/[section]/page.tsx` pass `params` and
  `searchParams` on. They are read under `Suspense`, so an unknown section answers with status 200.
- **Address:** `utils/catalog-address` reads and builds it. MY-892 and MY-893 add their parameters
  to `CatalogAddress` and to these two functions.
- **Sections:** a list in `constants/`, each with its title, path and part of `ProductsInput`.
- **Request:** `api/` reads `products` with `use cache`, as the categories are read.
- **First photos:** `ProductGrid` gets `isFirstRowEager`.

## Order

Each step with its test first.

1. `utils/catalog-address` with its constants and types.
2. `graphql/catalog-products.graphql` and `api/`.
3. `isFirstRowEager` of `ProductGrid`.
4. `CatalogResults` with `PageSizes`.
5. `CatalogContent`, `CatalogScreen`, the two routes.
6. `ai/map.md` and `ai/rules/react.md`.

## Check

`pnpm verify`. The local API with its demo data: products in the HTML, every section, wrong values,
a page past the last, the API unreachable; in the browser at 1920, 768 and 360, keyboard, Back and
Forward.
