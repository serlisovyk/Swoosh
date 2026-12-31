# "Download CSV" in the panel (MY-1009)

Spec: [design](../specs/2026-12-31-admin-csv-download-design.md).

## Order of work

1. `apps/admin/src/shared/csv`: the button, the hook that prepares and saves a file, and one util
   each for the separator, the name of the file, the saving and the message of a failure.
2. `features/orders`: `graphql/admin-orders-csv.graphql`, its hook in `queries/`, the input of the
   file from the address, the button in the list with the reason for a guest.
3. `features/products`: the same with `admin-products-csv.graphql`; `CreateButton` and the new
   button share a row, styled in `shared/list/styles`.
4. Browser test `panel-csv.e2e.spec.ts`; `ai/map.md`, `apps/admin/README.md`.

## Tests

Each step test first. Units for the utils; the lists with a stubbed API for what a person sees and
what is saved; the browser test reads a saved file of each list, on a desktop and on a phone.

## Check

`pnpm verify`, `pnpm test:e2e`, a look at 375 and 1280 px, a saved file read as text against the
counter of the list, and a download in Firefox.
