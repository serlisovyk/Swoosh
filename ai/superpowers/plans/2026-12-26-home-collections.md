# Collections of the home page (MY-897)

[Spec](../specs/2026-12-26-home-collections-design.md)

## The failed read that was kept

A site built without the API said that the products could not be loaded for a minute or more after
the API came back. The prerendered shell of every page carried, in its resume data cache, the error
of the `use cache` function of the categories: a thrown error is a value of that cache and lives
`cacheLife('minutes')`. A visit reads it instead of asking the API.

**Fix:** `queryForCache` of `@/shared/apollo/server` gives the failed read
`cacheLife({ revalidate: 0 })`: of several calls the shortest time counts, and Next leaves an entry
without a lifetime out of the shell.

## Choices

- **Block:** `ProductCollection` in `features/home`, a `Suspense` around the read through
  `getProducts`; what differs between the three is a constant.
- **Count:** 24 asked, sold out dropped, 12 shown at most.
- **Row:** `ProductSlider` gets `isWide` and `hasBorders`, `ProductCard` gets `isWide`.
- **Skeleton:** `ProductSliderSkeleton` next to the slider.
- **Screen:** the collections stand outside the column of the home screen: the slider has its own.

## Order

Each step with its test first.

1. `queryForCache` and the functions of `api/`.
2. The wide card, the slider and its skeleton.
3. The collections and the home screen.
4. Map and README.

## Check

`pnpm verify`. A production build with the API out of reach, started with it in reach through a
proxy of my own: the collections and the catalog in the first answer; with the proxy off again,
messages or nothing in their place.
