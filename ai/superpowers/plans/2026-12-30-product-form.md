# Plan: the form of a product (MY-1003)

Spec: [product form](../specs/2026-12-30-product-form-design.md).

## Order, one commit each

1. **API: the version of a product.** `products.version` (migration, 1 for every row),
   `Product.version`, `UpdateProductInput.version`. The check is the one of a staff note, moved to
   `common/validation` as `checkReadVersion`; it runs after the lock. Every `updateProduct` adds 1;
   stock and orders do not. Integration tests first.
2. **`ui`: a hint under `Input`** (`hint`, named by `aria-describedby`) and the look of a color
   input.
3. **`forms`: a select**, `FIELD_TYPE.SELECT` on `Select` through `useController`, and
   `FIELD_TYPE.COLOR` on `Input`.
4. **`forms`: a list of repeated groups**, `FIELD_TYPE.LIST`, on `useFieldArray`: `createItem`,
   `createFields(index)` with names such as `colors.0.hex`, `removeLabel`, `getRemovalReason`. The
   focus goes to the added item and to a neighbor of a removed one.
5. **`forms`: what a page with several buttons needs.**
   - `submitActions`: buttons that submit with a name, `onSubmit(values, token, action)`. They are
     not submit buttons, so Enter in a field never presses them.
   - `onSubmit` may give `{ savedValues }`: they become the clean values, what was typed while the
     request ran stays.
   - `onDirtyChange`, `disabled` (guest), `isBusy` (another request runs).
   - A new `key` gives the form new values, as today.
6. **Panel: prices, sizes and the changed fields** as pure functions of `features/products`.
7. **Panel: `/products/new`.** Fields, panel of state and buttons, `ROUTES`, admin only.
8. **Panel: `/products/:id`.** Loading, not found, states and buttons, publication question
   (`ConfirmDialog` gets `isUndoable`), the stock block (`StockEditor` takes a `hint` and tells of
   unsaved numbers), a guest.
9. **Panel: the conflict.** A hook of its own: the newest product, "Show the new version" (a new
   `key`) and "Save mine anyway".
10. **Panel: nothing is lost.** `shared/unsaved-work`: what holds unsaved changes is registered
    there. It gives the question on leaving (`useBlocker`, `beforeunload`), and the link of
    `UNAUTHORIZED` reads it: while something is unsaved it only says so and keeps the page.
11. **Panel: the list, the journal, the categories.** "New product", "Edit" or "View", the state
    "Draft" with its tab, the address of a product, the refusal text of a category.
12. **Browser test** `panel-product-form`: create, add pairs, publish, open on the storefront, take
    off sale.
13. **Docs:** map, READMEs of `admin` and `forms`, the rule of forms.

## Choices

- The form starts from a snapshot of the product and keeps it in the page, so a later read of the
  API or an emptied cache never changes what was typed. State and stock come from the latest read.
- Only values that differ from the snapshot, after turning text into what the API takes, are sent.
- "Take off sale" sends no version. Its answer moves the version of the snapshot only when it is the
  next one, so a change of another person still counts as a conflict.
- Stock lives outside the `<form>`, since it is a form itself; the layout is one grid.

## Check

Unit and component tests per step; integration for the API; `pnpm verify`, `pnpm test:integration`,
`pnpm test:e2e`; the size of the storefront against `main`; the page in a browser at 1440, 1024, 768
and 375.
