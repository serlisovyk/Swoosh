# Search and filters of products for the admin panel (MY-999)

Date: 2026-12-29 · Status: waiting for the author

What a client of `/graphql` gets. It adds to [products](2026-12-23-products-design.md) and serves
stage 13 of the [panel](2026-12-27-admin-panel-design.md). The page itself is MY-1000.

## The query

`adminProducts(input)` stays the only query of the list. Every new field may be left out or `null`,
and without them the answer is what it is today: every product, the newest first.

| Field         | Value                            | What it finds                                      |
| ------------- | -------------------------------- | -------------------------------------------------- |
| `search`      | at most 100 characters, trimmed  | names that look like the text, as the catalog does |
| `categoryId`  | a UUID                           | products of this category                          |
| `gender`      | `MEN`, `WOMEN`, `KIDS`, `UNISEX` | products of exactly this value                     |
| `stock`       | `IN_STOCK`, `LOW`, `SOLD_OUT`    | see "Stock"                                        |
| `isWithdrawn` | `true` or `false`                | taken off sale, or on sale                         |
| `sort`        | see "Order"                      |                                                    |

Different filters must all hold. `total` counts what they find.

`gender` differs from the catalog on purpose: there "Men" finds unisex pairs too, because a buyer
looks for what fits. The staff look for what is written in the product.

## Stock

The stock of a product is the sum of the pairs of all its sizes and colors.

| Value      | Pairs in total                        |
| ---------- | ------------------------------------- |
| `IN_STOCK` | 1 or more, so `LOW` ones are here too |
| `LOW`      | from 1 to 10                          |
| `SOLD_OUT` | 0                                     |

`LOW` counts withdrawn products too; `isWithdrawn: false` leaves them out. The home page (MY-1025)
takes the same number, for products on sale.

Rejected: "low" when any single size is almost gone. A product has from 5 to 21 sizes, and in the
demo shop 31 products of 41 have a size with one or two pairs: a filter that finds three quarters of
the shop warns of nothing. The price of the choice: a product with 30 pairs and its most popular
size sold out is not found.

## Order

| `sort`                    | Order                           | Products that are equal |
| ------------------------- | ------------------------------- | ----------------------- |
| left out                  | the newest first                | by id                   |
| left out, with a `search` | the most alike names first      | the newest first        |
| `NAME_ASC`, `NAME_DESC`   | by name, in any case of letters | the newest first        |
| `PRICE_ASC`, `PRICE_DESC` | by the price to pay             | the newest first        |
| `STOCK_ASC`, `STOCK_DESC` | by the pairs in total           | the newest first        |

The id is always the last step, so a product is never on two pages and none is lost between them. A
chosen `sort` wins over likeness.

## Who may read

Anyone: `adminProducts` becomes an open query, for a guest of the panel and for a manager.

- One query, not a second one for guests. [The guest view](../../decisions/2026-12-28-guest-view.md)
  asks for a request of its own where there is personal data, and a product has none.
- The exact stock is shown to a guest. `product(slug)` already gives it to anyone, withdrawn
  products included, so hiding it here would protect nothing.
- What becomes public is the list of withdrawn products: until now one had to know the address.
- When the session of the staff ends, the list still opens. The first change is refused with
  `UNAUTHORIZED`.
- The general limit of 60 calls a minute applies.

`createProduct`, `updateProduct` and `changeStock` stay with the administrator: `UNAUTHORIZED` for a
guest, `FORBIDDEN` for a buyer and a manager. Whether a manager sees "Products" in the menu is
decided in MY-1000.

## Data

No migration. The sum of the stock is counted from the sizes in the query; it is not stored, so it
can not differ from them. The indexes of colors by product and of sizes by color serve it. The
number of queries still does not depend on the number of products.

## Errors

- `VALIDATION_FAILED` with the field: a `search` over 100 characters, a `categoryId` that is no
  UUID, a wrong `page` or `pageSize`.
- An unknown `gender`, `stock` or `sort` is refused by the schema.
- A category that does not exist, nothing found and a page past the end give an empty list.
- A `search` of spaces only is no search.
