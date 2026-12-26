# Catalog

MY-851. What anyone gets from `/graphql` about the products on sale. The products themselves:
`2026-12-23-products-design.md`.

## Operations

| Operation         | Answer                                  |
| ----------------- | --------------------------------------- |
| `products(input)` | a page of the products on sale, `total` |
| `productFilters`  | the values that the filters can take    |
| `productsByIds`   | the cards of the listed products        |

An item of the page has `id`, `name`, `slug`, `price`, `oldPrice`, `discountPercent`, `gender`,
`isHit`, `isNew`, `isInStock`, `category`, `colors`, each a `name` and a `hex`, `photos` and
`rating`, see [ratings](2026-12-24-ratings-design.md). Sizes, stock and the description are in
`product(slug)`. The lists never show a withdrawn product. A sold-out one is, with
`isInStock: false`: it is `true` when any size of the product has stock. The list gives no numbers
of stock.

`photos` are the first 5 photos of the product whose sizes are ready, in their order, each with
`alt` and `sizes`, see [photos](2026-12-23-product-photos-design.md). Without one the list is empty.

## Cards by ids

`productsByIds(input)` takes `productIds`, at most 200, `page` and `pageSize`, such as the favorites
of a guest. The answer is a page like that of `products`, in the order of the list. Ids of no
product and of withdrawn products are skipped and not counted in `total`; an id listed twice gives
one card. More than 200 ids, or one that is not a UUID, is `VALIDATION_FAILED` with `productIds`.

## Input

Of `products`, every field but `page` and `pageSize` narrows the list and may be left out, be `null`
or an empty list.

- `categoryIds`: ids of categories.
- `genders`: `MEN` finds the products of `MEN` and of `UNISEX`, `WOMEN` those of `WOMEN` and of
  `UNISEX`, `KIDS` only those of `KIDS`. `UNISEX`, which `productFilters` never offers, finds only
  the products of `UNISEX`.
- `sizes`: sizes with something in stock.
- `colors`, `materials`: names as `productFilters` gives them, in any case of letters. A name is
  compared whole.
- `minPrice`, `maxPrice`: cents, both included.
- `isHit`, `isNew`: `true` or `false`. `hasDiscount`: `true` has an `oldPrice`, `false` has none.
- `search`: at most 100 characters, trimmed, looked for in the name.
- `sort`: `NEWEST`, `OLDEST`, `PRICE_ASC`, `PRICE_DESC`, `RATING_DESC`. Without one a search puts
  the most alike names first, then the newest; without a search the order is `NEWEST`.

A list takes at most 50 values. Values of one filter are alternatives: a product matches any of
them. Different filters must all hold. With both `colors` and `sizes`, one color of the product has
one of the sizes in stock.

## Search

The name is found when a part of it looks like the searched text (`pg_trgm`), in any case of
letters, so a search may also show names that are only alike, such as Salomon for "Samba". One
wrong, missing or extra letter is forgiven in a word of five letters or more. In a word of three or
four letters, such as Puma or Nike, some typos are not found. A chosen `sort` wins over likeness.

## Order and pages

Pages as in the list of the administrator. Products that are equal in the order are ordered by id,
so a product is never on two pages. No result and a page past the end give an empty list.

## Values of the filters

`categories` (as in `categories`), `genders` (of `MEN`, `WOMEN` and `KIDS`, in this order, those
that would find something: a `UNISEX` product gives `MEN` and `WOMEN`), `sizes` (with stock,
ascending), `colors` and `materials` (one spelling of each name in any case of letters, by name, at
most 100), `minPrice` and `maxPrice`. All are taken from every product on sale and do not depend on
the filters in use. An empty shop gives empty lists and `null` prices.

## Errors

A wrong value is `VALIDATION_FAILED` with the field: a list that is too long, a `categoryIds` item
that is not an id, a negative price. An unknown `sort` or gender is refused by the schema,
`BAD_REQUEST`.
