# The section "Staff": plan

MY-1015, after the [design](../specs/2026-12-31-staff-section-design.md). It follows the blog and
categories sections: the same parts in the panel.

## Order of work

Each step starts with its test and is one commit.

1. API: `UsersInput` takes `roles`; the schema.
2. Panel: an `ErrorLink` for `FORBIDDEN` next to the one for `UNAUTHORIZED`; `StaffGate` draws the
   shell anew for another role.
3. Panel: `features/staff`, `pages/staff-page`, the route, the menu, the links of the journal: both
   lists.
4. Panel: the dialog of the role.
5. Panel: the dialog that invites, with the way from a taken email to the role.
6. Panel: "Send again" and "Cancel".
7. `apps/web/e2e/panel-staff.e2e.spec.ts`; the test shop gets a manager for each screen.
8. Docs that became wrong.

## Choices

- `roles` left out, `null` or an empty list gives everyone, as an empty filter of the catalog does;
  a repeated role is refused.
- After a refusal the panel reads `me` past the cache and compares the role with the cached one. No
  `me` in the cache, as for a guest and on the sign-in page, means nothing to ask.
- A change of one's own role has no code of its own: the list is read again, the API refuses it and
  the panel asks who this is.
- `changeUserRole` is sent with `no-cache`: it must not write the new role of oneself into the
  cache, which the refusal is compared with.
- The account of a taken email comes from `users` with the email as the search, the exact one of the
  answer.

## Tests

- API: `tests/integration/identity/users/users-list.integration.spec.ts`.
- Panel: the link in `shared/apollo`; the lists, both dialogs and both actions in
  `features/staff/components`; the menu and the journal links.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px.
