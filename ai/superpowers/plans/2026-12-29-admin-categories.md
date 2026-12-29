# Categories in the panel: plan

MY-998, after the [design](../specs/2026-12-29-admin-categories-design.md).

## Order of work

Each step starts with its test and is one commit.

1. `@swoosh/shared`: `toSlug` in `utils/slug`, its patterns next to `SLUG_PATTERN`, cut to
   `SLUG_MAX_LENGTH`; the demo data takes it from there.
2. `@swoosh/forms`: `follows: { name, toValue }` of a text field. A hook marks the fields that the
   person edited and passes each change on to the fields that follow. It reacts to the input event,
   so nothing changes when a form opens.
3. API: `moveCategory(id, place)`; `position` leaves the inputs, so `POSITION_MAX` goes and the seed
   data lose their positions. A new category and a move lock all rows in the order of ids and then
   read them.
4. API and panel: the journal section `CATEGORIES`, its migration, texts and link in the journal.
5. Panel: a link of the menu names its `viewers`; the roles and the guest.
6. Panel: `features/categories`, `pages/categories-page`, the route and the menu link: the list and
   the moves; then creation and change; then deletion.
7. `apps/web/e2e/panel-categories.e2e.spec.ts`.
8. Docs: `ai/map.md`, `ai/rules/react.md`, `apps/admin/README.md`.

`@swoosh/ui` gets one icon, `layers`, for the menu, as in the chosen mockup.

## Focus

- A move: the pressed button, or the other one of the row at an edge.
- A deletion: "Delete" of the next row, else of the previous one, else "New category".
- A closed form: the button that opened it, which the native dialog does itself.

## Check

`pnpm verify`, `pnpm test:integration`, `pnpm test:e2e`, and by hand in Chromium at 1440 and 375px
as an administrator, a manager and a guest, with the storefront menu read after its cache is new.
