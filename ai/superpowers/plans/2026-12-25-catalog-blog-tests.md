# Plan: MY-941, tests of catalog and blog

Only `apps/api/tests` changes, plus the seven lines of these files in `UNSPLIT_FILES`. No change of
`src`. Moved tests keep their text.

## Division, by topic

| Long file               | Becomes                                                               |
| ----------------------- | --------------------------------------------------------------------- |
| `blog`                  | `blog-reading`, `blog-editing`, `blog-publishing`                     |
| `blog-photos`           | `blog-photos` (what an article shows), `blog-photos-removal`          |
| `review-photos-reading` | itself (who sees what), `review-photos-moderation` (checks and sizes) |
| `catalog`               | `catalog` (cards, order, pages), `catalog-filtering`                  |
| `products-update`       | `products-update` (values), `products-update-colors`                  |
| `favorites`             | `favorites` (marking), `favorites-list`                               |
| `products-photos`       | `products-photos`, `products-photo-jobs` (the job that makes sizes)   |

`catalog-filters` is renamed to `catalog-filter-values`, so that it is not taken for
`catalog-filtering`.

## Shared preparation

- What exists is used: `refusal` of `cart.utils`, `registerAdmin`, `setRole`, `askAs`, `UNKNOWN_ID`,
  `countSizeObjects`.
- New, only for what two files or more need: queries and helpers of articles and favorites, the
  lists of review photos, `countQueries`, the states of files, the types of a photo answer and an
  app on an empty database.
- The photos of products, articles and reviews share the states of files, the shape of an answer and
  the start on an empty database. Their queries and rules differ and stay apart.

## Order

1. Division. 2. Helpers. 3. `test.each` and removals, only where the same behavior is checked with
   the same data; in doubt the test stays.

## Check

The number of tests and the time of these groups before and after; a source line is broken once for
what was rewritten; `pnpm verify`.
