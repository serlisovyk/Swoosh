# Products, sizes and stock

MY-849. What a client of `/graphql` gets.

Changed by [a product by id and drafts](2026-12-29-product-draft-design.md): a new product is a
draft rather than on sale at once, `product(slug)` does not find a draft, and `adminProduct(id)`
gives any product.

## Operations

| Operation                  | Who    | Answer                     |
| -------------------------- | ------ | -------------------------- |
| `product(slug)`            | anyone | the `Product`              |
| `adminProducts(input)`     | anyone | a page, withdrawn ones too |
| `createProduct(input)`     | admin  | the new `Product`          |
| `updateProduct(id, input)` | admin  | the changed `Product`      |
| `changeStock(input)`       | admin  | the changed `ProductSize`s |

A `Product` has `id`, `name`, `slug`, `description`, `price`, `oldPrice`, `discountPercent`,
`material`, `gender`, `country`, `releaseYear`, `category`, `colors`, `photos`
([photos](2026-12-23-product-photos-design.md)), `isHit`, `isNew` and `isWithdrawn`. A color has
`id`, `name`, `hex` and `sizes`; a size has `id`, `size` and `stock`. The id of a size names one
pair of a color and a size: a cart and an order point to it.

Every size is listed, one with `stock: 0` too: it is shown as sold out. Colors are ordered by name,
sizes by number.

## Fields

- `name`: trimmed, not empty, at most 100 characters. `slug`: as of a category, and unique.
- `description`: trimmed, not empty, at most 2000 characters. `material`: the same at most 100, or
  `null`.
- `price`, `oldPrice`: whole cents, from 1 to 100 000 000. `oldPrice` is greater than `price`, or
  `null`: an equal one makes no discount and is refused like a smaller one.
- `discountPercent`: the share of `oldPrice` that was taken off, rounded and kept from 1 to 99; 0
  without `oldPrice`. It is not stored.
- `gender`: `MEN`, `WOMEN`, `KIDS` or `UNISEX`, a unisex pair being one for adults of both.
- `country`: where the pair is made; trimmed, not empty, at most 100 characters, or `null`.
- `releaseYear`: a whole number from 1900 to 2100, or `null`.
- `categoryId`: the id of a category.
- `colors`: from 1 to 20. A color has a trimmed `name` of at most 100 characters, different within
  the product in any case of letters, a `hex` like `#1a2b3c`, and from 1 to 30 different `sizes`.
- A size is a number from 15 to 60 with at most one decimal place, such as `42.5`. It is stored as
  `numeric(3,1)` and compared as a number: `42` and `42.0` are one size.
- `isHit`, `isNew`: required. `isWithdrawn`: only in `updateProduct`.

`createProduct` needs every field but `oldPrice`, `material`, `country` and `releaseYear`.
`updateProduct` changes only the fields that were sent; `null` empties those four and is refused
elsewhere.

## Colors and sizes

`colors` in `updateProduct` is the whole new list. A color with its `id` stays and may get another
name, hex or sizes; one without an `id` is new; one that is left out is removed with its sizes. A
size that stays in a color keeps its id and its stock. A new size starts with `stock: 0`.

Only a size with `stock: 0` can be removed, alone or with its color: the administrator brings the
stock to 0 first. An edit that would remove stock is `colors: INVALID` and changes nothing.

## Stock

`changeStock(input: { changes: [{ sizeId, change }] })` adds each `change` to the stock of its size:
a negative number takes off, at most 100 000 either way. The list has from 1 to 500 lines, a size
only once. Either every line is stored or none; the answer keeps the order of the list. A new
product and a new size have nothing until it is called.

Guaranteed:

- The stock is never negative.
- Changes and orders at the same moment all count: a change locks its sizes before it reads them.
- `updateProduct` never writes the stock of a size that stays and never removes a size that has
  stock, also one that got it while the edit ran.
- Two edits of one product wait for each other, so the price and the old price stay right together.

Not guaranteed:

- Of two edits that send one field, the later one wins. The same holds for `colors`: a size that
  only the first one added is removed by the second, while its stock is 0.
- A change of the stock of a size that was just removed is refused like one of an unknown size.
- A color cannot always take a name that another color gives up in the same edit: depending on the
  order of the list the answer is `colors: TAKEN`, and two colors can never swap their names.

## Withdrawn products

A product is never deleted. With `isWithdrawn: true` it leaves the catalog but stays in
`adminProducts` and in `product(slug)`, so a link to it from an order or a search engine still
opens. It keeps its slug, its sizes and their stock. `false` puts it back.

## The list of the admin panel

Pages as in the list of users, the newest first. An empty shop gives `total: 0`. The number of
database queries does not depend on the number of products. Who reads it, its search, filters and
orders: [search and filters](2026-12-29-admin-products-search-design.md).

## Categories

`deleteCategory` of a category that has a product, a withdrawn one too, is `CONFLICT`.

## Errors

- No product with this slug or id: `NOT_FOUND`.
- A slug that exists: `slug: TAKEN`. Two colors of one name: `colors: TAKEN`.
- An old price that is not greater than the price: `oldPrice: INVALID`, also when only one of the
  two was sent.
- No category with `categoryId`: `categoryId: INVALID`. A color id that the product does not have,
  or one sent twice: `colors: INVALID`.
- In `changeStock` every wrong line is named, counted from 0. A change that leaves a negative stock:
  `changes.3.change: INVALID`. No size with this id: `changes.3.sizeId: INVALID`. The same size
  twice: `changes: INVALID`.
- A removed size that has stock: `colors: INVALID`.
- Other wrong values: `VALIDATION_FAILED` with the field, such as `colors.0.sizes`.
