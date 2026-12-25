# Characteristics of a product (MY-931)

Specs: [products](../specs/2026-12-23-products-design.md) and
[catalog](../specs/2026-12-23-catalog-design.md).

## Choices

- `gender` is a PostgreSQL enum `product_gender` from a `PRODUCT_GENDER` object in
  `products.constants.ts`, registered as `ProductGender`; input and answer use the one enum.
- The filter and `productFilters.genders` read one map, `GENDERS_BY_FILTER` in
  `catalog.constants.ts`: each gender to the stored values it finds.
- The column has no default, so an insert that forgets it fails. `drizzle-kit` writes two
  migrations: the first adds the column with the default `UNISEX`, which fills the products that
  exist, the second drops the default.
- An index on `gender`, as on the topic of an article.
- `country` takes `NAME_MAX_LENGTH`, as `material` does. The bounds of `releaseYear` are
  `RELEASE_YEAR_MIN` and `RELEASE_YEAR_MAX` of `@swoosh/shared`, next to the other limits. Neither
  field has a check in the database.

## Steps

One commit each, the test first.

1. `gender`: constants, table, the two migrations, `ProductInput`, `Product`, `CatalogProduct`,
   `schema.graphql`. In `tests/support`, `AIR_MAX` gets a gender, which every `createProduct` of a
   test then sends, and `PRODUCT_FIELDS` reads it; the raw inserts of the categories and favorites
   tests name the column.
2. `country` and `releaseYear`: the two limits in `shared`, table, migration, input, type, schema.
3. `genders` in `products` and `productFilters`: input, repository (one condition and one query of
   the genders on sale), service, a function in `catalog.utils.ts` for the offered ones, schema.

## Tests

- Integration: create and update with the three fields and without the last two; `null` and wrong
  values of each; `gender` on a card; the filter for every value and two together; `productFilters`
  of an empty shop, of a unisex product alone, of a withdrawn one.
- Unit: the offered genders of none, of each and of all.

## By hand

On the database `swoosh_931` and port 4131: migrate as on `main`, insert a product, apply the new
migrations and see it `UNISEX`; then the requests of the specs, errors included.
