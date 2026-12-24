# MY-935: module groups and a folder for the tests of the API

A pure move in `apps/api`: files and import paths change, their content does not. The layout follows
Atrium: `src/modules/<group>/<module>` and `tests/` next to `src`.

## Layout

- Groups, each with `<group>.module.ts` and an `index.ts` that `app.module.ts` imports: `identity`
  (auth, users, account), `catalog` (products, categories, reviews, favorites), `sales` (cart,
  promo-codes, delivery, orders, payments), `forms` (contact-requests, individual-orders,
  newsletter), `platform` (uploads, photos, system). `blog` stays in `modules`. A group module lists
  what `app.module.ts` lists today, so `photos` comes in only through the modules that use it.
- Folders inside modules, each with an `index.ts`: `products/catalog`, `products/photos`,
  `blog/photos`, `reviews/photos`, `payments/stripe`. Every topic of `auth` has one file, so `auth`
  gets no folder.
- `tests/unit` and `tests/integration` mirror `src` without the `modules` level:
  `tests/integration/catalog/products`, `tests/unit/common/jobs`. File names stay, so
  `jest integration` selects the same files.
- `tests/support`: `utils/`, `probe/` and `schema.write.ts`.
- `@tests/*` points to `tests/*`; code under `src` is reached through `@/`.

## Order of work

One commit each; every one passes `pnpm --filter @swoosh/api typecheck`.

1. This plan.
2. `git mv` of the modules into groups, the group modules, `app.module.ts`.
3. The folders inside modules.
4. The tests, with `jest.config.ts`, `tsconfig.json`, `tsconfig.build.json` and `internalPattern` of
   `oxfmt.config.ts`.
5. Docs: the map, the API README, the rules of code style, API and testing, the self-review
   playbook, a decision record.

Import paths are rewritten by a Node script kept outside the repository.

## Check

- Unit and integration tests: the same numbers before and after.
- `pnpm schema:write` leaves `schema.graphql` as it is; `pnpm db:generate` creates nothing.
- `pnpm build`: no tests in `dist`, `dist/main.js` and `dist/scripts/create-admin.js` in place; the
  built API starts and `admin:create` runs.
- All checks of `AGENTS.md`.
