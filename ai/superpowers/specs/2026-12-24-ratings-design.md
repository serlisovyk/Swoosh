# Ratings of products

MY-862. The average rating of a product, and the catalog sorted by it. Reviews and their statuses:
`2026-12-24-reviews-design.md`.

## The field

`CatalogProduct` and `Product` get `rating: ProductRating!`. So it comes with `products` (also with
a search), `favorites`, `product(slug)` and the answers of the administrator about a product. The
cart has no rating.

| `ProductRating` | Type              | What it is                                             |
| --------------- | ----------------- | ------------------------------------------------------ |
| `average`       | `Float`, nullable | the mean rating, one decimal; `null` without a review  |
| `count`         | `Int!`            | the number of reviews                                  |
| `breakdown`     | `[RatingCount!]!` | `{ rating, count }` for 5, 4, 3, 2, 1, also those of 0 |

- Only `PUBLISHED` reviews count.
- A product without a review: `average: null`, `count: 0`, five counts of 0. A low rating is a
  number, such as `1`.
- The API rounds, half up: 4.25 is `4.3`, 4.96 is `5`. A front end does not round again.

## When it changes

It is counted at every request, so the next answer after a change of a review already has it:

| Change                                        | The review |
| --------------------------------------------- | ---------- |
| `publishReview`                               | counts     |
| `updateReview`, also with nothing different   | leaves     |
| `rejectReview` of a published one             | leaves     |
| `deleteReview`, a removed account in database | leaves     |

A product withdrawn from sale keeps its rating, which only the administrator then sees: the catalog,
the favorites and `product(slug)` do not show such a product.

## Sorting

`products(input)` takes `sort: RATING_DESC`, the highest first:

1. by the exact average, not the rounded one;
2. equal averages, the more reviewed first;
3. then the newest, then by id, so a product is never on two pages;
4. products without a review last, the newest of them first.

One review of 5 therefore stands above two hundred with an average of 4.9. The sort works with every
filter and with a search, where it wins over likeness like any chosen sort. It changes neither the
products of the list nor `total`. Without `sort` nothing changes. A review published between two
pages may move a product, as a changed price does.

`productFilters` gets no filter by rating.

## Errors

No new ones. An unknown `sort` is refused by the schema, `BAD_REQUEST`.
