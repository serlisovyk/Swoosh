# What the storefront needs to read (MY-928)

Specs: catalog, orders, payments and the GraphQL errors design in `ai/superpowers/specs/`.

## Steps

1. `orders`: the public query `orderByRequest` in `OrderHistoryService`, on the `findByRequest` of
   the repository, with a limit of 30 calls a minute.
2. `products`: the public query `productsByIds` on `CatalogService.findPageByIds`, which now also
   takes an id in capital letters or twice. The most ids are `FAVORITES_MAX`: the list is that of
   the favorites of a guest.
3. `products`: `CatalogProduct.photo` becomes `photos`, the first 5 ready ones. `CartItem` picked
   `photo` from the card, so it declares its own and does not change for a client.
4. `common/throttler`: the optional `WEB_SERVER_SECRET`, sent in `x-web-server-secret`. The guard
   overrides `handleRequest` and lets the call pass when its limit is the general one: an operation
   with its own limit has other numbers. Digests of the two secrets are compared in constant time.
5. Docs: README, `.env.example`, the rules of the API.

## Tests

- Integration: `orders`, a new file for `orderByRequest`; `catalog`, a new file for `productsByIds`;
  the photos of a card in the catalog and favorites files.
- Unit: the comparison of the secrets; the limits with and without the header on the probe app; the
  config of the variable.

By hand on port 4128: an online order as a guest, `orderByRequest` before and after `PAID`,
`productsByIds`, the photos of a card, 100 calls of `categories` with and without the secret.
