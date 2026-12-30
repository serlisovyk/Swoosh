# Plan: photos on the form of a product (MY-1004)

Spec: [design](../specs/2026-12-30-product-photos-block-design.md). No API change, no new library.

## Where

`apps/admin/src/shared/photos`, knows a list, a limit and the words for its owner:

- `utils/`: the draft list (from saved photos, input for the API, move, follow a newer saved list),
  the status of a line, files added with their refusals; `validation/`: what stops a save.
- `api/`: the PUT to the storage; `graphql/`, `queries/`: `createUpload`, `finishUpload`.
- `hooks/`: `use-photo-drafts` (the list), `use-photo-sending` (files sent and sent again),
  `use-preview-release` (object URLs), `use-photo-polling`, `use-ignored-file-drop`, `use-photos`
  over the first three.
- `components/photo-block` with a line and its picture.

The storefront's PUT is not moved to `@swoosh/shared`: it is a request, not a pure function.

In `features/products`: `use-product-photos`, the section in the form, `photos` in the save, the
publish question, the unsaved guard, the fragment `PhotoDetails`.

The move buttons of the categories (constants, focus, look) move to `shared` first: two users now.

## Rules of the list

- A line is derived, not stored: the draft keeps what was chosen and typed, the state and the sizes
  come from the read product by `fileId`.
- A draft equal to the last saved list follows a newer one; a changed draft stays.
- A local preview stays while the page lives, so a picture never blinks after a save.
- A problem of a line stands at its description, so the focus of the form finds it.
- `File not found` on save: the photos that are not saved yet become "Not sent".

## Order

1. Refactor of the move buttons; the category tests stay green.
2. Utils of the list with their tests.
3. The block, the upload and the wiring, with `product-photos.spec.tsx`.
4. Processing and its polling; the drop past the block.
5. Browser test `panel-product-photos`, docs.

## Check

Panel tests per the spec, `pnpm verify`, `pnpm test:e2e`, the page at 1440 and 375 px.
