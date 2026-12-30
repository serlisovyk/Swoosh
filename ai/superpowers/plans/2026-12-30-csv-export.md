# Plan: orders and products as CSV (MY-1008)

Spec: [csv export](../specs/2026-12-30-csv-export-design.md). Each step is test first and one
commit.

1. **Making CSV.** `apps/api/src/shared/utils/csv`: headings and rows of values to text. A value is
   a text, a number, an amount in cents or nothing; only a text meets the formula rule. Constants
   and types in `shared/constants` and `shared/types`. Unit test in `tests/unit/shared/utils/csv`.
2. **One snapshot.** `common/database`: the options of a transaction that only reads one snapshot.
   At most 10 000 ids go into one query, far below the 65 535 parameters of PostgreSQL.
3. **Labels.** `PRODUCT_STATE_LABELS` in `@swoosh/shared`; the panel takes its labels from there.
4. **Orders.** `adminOrdersCsv`: the input is `AdminOrdersInput` without the page, the value set
   `CsvSeparator` is registered in `common/graphql`. `order-csv.service.ts` counts, refuses more
   than 10 000, reads the orders and their items in one snapshot and logs the id of the person and
   the number of orders; `order-csv.utils.ts` makes the columns. Filters and order are those of the
   list. Integration test `order-csv.integration.spec.ts`, then `pnpm schema:write`.
5. **Products.** `adminProductsCsv`, the same way: `product-csv.service.ts`, `product-csv.utils.ts`,
   one row per size, one row for a product without sizes. Integration test
   `product-csv.integration.spec.ts`, then the schema.
6. **Docs.** The rows of orders and products in `ai/map.md`.

## Checks

`pnpm verify` and `pnpm test:integration`. By hand: the queries on a running API, the time of 10 000
orders on the test database, and example files of both separators opened in LibreOffice.
