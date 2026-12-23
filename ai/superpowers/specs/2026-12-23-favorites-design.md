# Favorites

MY-853. What a signed-in user gets from `/graphql`. A favorite is a product, not a color or a size.

## Operations

| Operation             | Answer                                   |
| --------------------- | ---------------------------------------- |
| `favorites(input)`    | a page of the favorite products, `total` |
| `favoriteProductIds`  | the ids of the favorite products         |
| `addFavorites(input)` | `true`                                   |
| `removeFavorite(id)`  | `true`; `id` is the id of the product    |

Each works with the favorites of the user who calls it and no one else's.

## Adding and removing

`addFavorites` takes `productIds`, at most 200: one id for the heart of a card, several for the
favorites of a guest, which the front end sends after a login or a registration. Ids of no product
and of withdrawn products are skipped. A product that is already a favorite is not stored twice: it
becomes the last added. An empty list changes nothing. Removing what is not a favorite changes
nothing.

## The list

Items are the cards of the [catalog](2026-12-23-catalog-design.md), pages as there. The last added
come first; those added by one call have a steady order among themselves. A withdrawn product is not
shown and not counted, and comes back with the sale. A sold-out one is shown.

## The ids

For the hearts of the cards. They also name the withdrawn products.

## The limit

Both the list and the ids take the 200 favorites added last. Older ones stay stored: they come back
when newer ones are removed, and adding one again makes it the last added.

## Errors

- A guest: `UNAUTHORIZED`.
- More than 200 ids, or an id that is not a UUID: `VALIDATION_FAILED` with `productIds`.
- `removeFavorite` with an id that is not a UUID: `BAD_REQUEST`.
