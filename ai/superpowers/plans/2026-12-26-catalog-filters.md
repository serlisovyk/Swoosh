# Catalog filters and sorting (MY-892)

Spec: `ai/superpowers/specs/2026-12-26-catalog-address-design.md`.

## Order

1. White background of the site, by a token.
2. The menu marks the current category: `getAriaCurrent` takes the category of the address,
   `CurrentLink` reads it with `useSearchParams` under the Suspense it already has.
3. `size` of the address becomes `pageSize`.
4. `features/catalog`, data: the address reads and writes filters and sort, `toProductsInput` builds
   the request (dollars to cents), `getProductFilters` reads the values with `use cache`.
5. `CatalogFiltersProvider` and `useCatalogFilters`: `useTransition` around `router.push`,
   `useOptimistic` so that the controls show a choice at once and a second click keeps the first.
   `CatalogUpdating` marks the old list while the new one comes.
6. Controls, one set for both places: `CategoryFilter` (`Select`), `CheckboxFilter` for size, color
   and material, `PriceFilter` (`RangeSlider`, committed on release), `CatalogSort` (`Select`).
7. `FilterBar` from 1200px with popovers, `FilterPanel` below it in a `Drawer`.
8. `ChosenFilters` with "Reset all", `NothingMatches` with "Reset filters".

## Tests

- Pure: the address (round trip, wrong values, limits, crossed prices), the request, the values of
  the controls, the chips.
- Components: each control changes the address from the first page; the pending list; empty and
  failed states; the current link of the menu.

## Check

`pnpm verify`, then the storefront on port 3192 with `curl`: filtered links, wrong values.
