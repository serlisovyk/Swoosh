# Information pages (MY-916)

[Spec](../specs/2026-12-26-information-pages-design.md).

## Choices

- A feature per page: `about`, `delivery`, `privacy`; `Advantages` comes from the root of `home`.
- Texts are plain JSX split into section components.
- `shared/styles`: `long-text` (headings, lists, table, note) for the blog article too, `title-line`
  (the line beside a title, also of a slide), `page` (column and spacing of a screen).
- `delivery` is read by `getDelivery` with `use cache` for minutes. The two parts that need it are
  async components under `Suspense`, so the words stand in the page without the API.

## Order

1. `shared/styles`; `features/about`, its photo and route; `Advantages` out of `home`.
2. `features/delivery`: query, `getDelivery`, screen, route.
3. `features/privacy`: screen, route.
4. `ai/map.md`, `apps/web/README.md`.

## Tests

- `getDelivery`: the answer, kept for minutes; nothing on a failure.
- `CourierTerms`, `PickupShops`: with the data of the API and without it.
- The three screens: headings, the links, the `#payment` anchor, the table of cookies.

## Check

`pnpm verify` and the three pages on port 3196, with the API and without it.
