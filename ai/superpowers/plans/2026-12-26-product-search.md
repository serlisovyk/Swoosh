# The search for a product (MY-893)

[Spec](../specs/2026-12-26-catalog-address-design.md)

## Choices

- **Address:** `search` is a part of `CatalogAddress`; `utils/catalog-address` reads and builds it.
- **Sort:** with a search the usual order is `relevance`, sent to the API as no sort.
- **Form:** one `SearchForm` in `shared/components`, `next/form` with a native input: `Input` of
  `ui` needs a visible label, which the design does not have.
- **Text of the field:** the smallest client component reads `useSearchParams` under `Suspense`; the
  fallback is the same form without the text.
- **Header:** the field is a native popover placed by CSS anchors, so it opens without scripts.
- **Nothing found:** `CatalogContent` returns the heading and `SearchNothingFound`.

## Order

Each step with its test first.

1. `search` and the sort in the address, the input of the API and `CatalogSort`.
2. `CatalogHeading` out of `CatalogContent`, then the heading of a search.
3. `SearchForm` and the form that follows the address.
4. The field of the header and of the menu; `ROUTES.SEARCH` is removed.
5. `SearchNothingFound`.
6. `ai/map.md`.

## Check

`pnpm verify`. The built storefront with the local API by curl: the results, `nike` and `Nike`, a
typo, nothing found, an empty and a long text, markup in the text.
