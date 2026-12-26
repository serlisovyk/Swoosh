# Account menu, profile and password (MY-904)

[Spec](../specs/2026-12-26-account-design.md)

## Choices

- **Menu:** one list of links in `constants/`, one `AccountMenuList`; its look (column, tiles) is
  chosen by CSS. The layout owns the column and the drawer, `/account` its own tiles.
- **Forms:** `useForm` of `shared/forms`, one hook of `queries/` per mutation.
- **New values:** the mutation answers the `User`, so Apollo updates `me` itself.
- **Cancel:** the profile form is drawn anew by a new `key`.

## Order

Each step with its test first.

1. `me` with `email`, `phone`, `emailConfirmedAt`.
2. `ROUTES`, the menu and the layout.
3. The notice of an unconfirmed email.
4. `/account/profile`: the profile, then the email.
5. `/account/password`.
6. Docs.

## Check

`pnpm verify`; the built pages answer on port 3204; the operations are called on the running API.
