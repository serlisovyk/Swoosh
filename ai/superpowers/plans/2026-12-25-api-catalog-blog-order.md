# API Order in Catalog and Blog Plan (MY-938)

**Goal:** `catalog` (products, categories, reviews, favorites) and `blog` follow the rules of
MY-936, and every field, argument, query and mutation of theirs has a description. The behavior does
not change: `schema.graphql` differs only by descriptions, no migration appears.

No spec: no behavior appears or changes. No new library.

## Steps, one commit each

1. **Models and enums.** `@ObjectType()` classes leave `*.types.ts` for `*.models.ts`;
   `PRODUCT_GENDER`, `PRODUCT_SORT`, `REVIEW_STATUS`, `REVIEW_SORT`, `ARTICLE_TOPIC` with their
   types and `registerEnumType` go to `*.enums.ts`, also those that tables import. Indexes keep
   their names.
2. **Order and one-off texts.** Constants: texts, numbers and patterns, collections. Types: derived,
   then interfaces. The messages used once (`CATEGORY_IN_USE_MESSAGE`,
   `REVIEWED_PRODUCT_NOT_FOUND_MESSAGE`, `NOT_RECEIVED_MESSAGE`, `PHOTOS_PENDING_MESSAGE`) are
   written in place. `SIZE_NOT_FOUND_MESSAGE` stays: its only use is in `sales/cart`.
3. **`toFilter`** takes its input apart once. The file reaches 300 lines at most, so it is not
   split.
4. **`userId`.** Resolvers of favorites and reviews that need only the id take `{ id: userId }`;
   `reviews.service` takes it once where it needs the user too. Signatures of services stay.
5. **Descriptions** of catalog, then of blog, with the enums; `pnpm schema:write` in each.

Fields that come from `platform` (`Photo`, `PhotoInput`, `UploadInput`) are MY-937.

## Check

The checks of `AGENTS.md`; the specs with the database of these modules; the schema of `main` and of
the branch with descriptions removed are equal, and no element of these modules lacks one;
`pnpm db:generate` says "No schema changes"; introspection of the running API shows the
descriptions. No new test: no behavior is new, the existing specs cover the moves.
