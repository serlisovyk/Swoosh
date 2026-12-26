# Favorites of the storefront: plan

MY-906. Spec: [storefront favorites](../specs/2026-12-26-storefront-favorites-design.md).

## Changing a favorite of the account

The choice is written to the Apollo cache at once. Only one request per product is in flight:
presses made meanwhile are remembered, and when the answer comes the last choice is sent if it
differs from what was saved. So answers of one product cannot overtake each other, different
products do not wait for each other, and a refusal brings back what was saved.

## Order

1. `shared/favorites`: the list of a guest in `localStorage` with `useSyncExternalStore`, the ids of
   the account, the change of one product, `useFavorites`.
2. `FavoriteButton` in `features/products`, on the card and on the product page.
3. `FavoritesLink` in the header of `shared/layout`; it also sends the list of a guest after a
   sign-in.
4. `features/favorites` and `/favorites`: `favorites` for a user, `productsByIds` for a guest. A
   change of an account drops `favorites` from the cache, so the page reads it again. The line of
   the account menu.
5. Map and README.

Each step starts with its tests. At the end `pnpm verify`, and a build served on a port of its own
and read with `curl`.
