# Plan: a copy of a product and its printed card (MY-1005)

[Spec](../specs/2026-12-31-product-copy-and-print-design.md). Only the panel and one option of
`@swoosh/forms`; the API does not change. Each step starts with its test.

1. `@swoosh/forms`: a text field takes `autoFocus` (`form-focus.spec.tsx`).
2. The copy, `features/products`:
   - `utils/copy-values`: the values of the form of the source, with an empty address and empty
     `colorId`s.
   - `components/product-copy`: reads the source with `useProduct`, shows `RecordPending` or
     `ProductNotFound`, shared with `product-view`, then `ProductCreation` with `source`: the note,
     the categories of the source until the list comes, the focus in "Name".
   - `ROUTES.PRODUCT_COPY` and `COPY_SOURCE_PARAM` of `shared/config`; `new-product-page` chooses
     the copy by the parameter.
   - `components/product-tools`: "Duplicate" in the panel of buttons of `product-editor`.
   - Tests: `product-copy.spec.tsx` and `product-tools.spec.tsx`, on the whole panel.
3. The sheet:
   - `components/product-sheet`: in the page of a product, shown only on paper; `product-view` takes
     the rest of the page off paper.
   - `utils/main-photo`: the sheet and the list of products pick the main photo the same way.
   - "Print" in `product-tools`, `utils/print-sheet`: waits for the photo, then `window.print()`;
     the line about unsaved changes.
   - Tests: `product-sheet.spec.tsx`, `main-photo.utils.spec.ts`.
   - The panel of buttons is taller, so the form keeps more room for it on a phone.
4. `panel-product-form.e2e.spec.ts`: the print media shows the sheet without the form; a copy opens
   with the focus in "Name" and an empty address.
5. `apps/admin/README.md`.

Check: the page at 1280 and 375 pixels; PDFs on A4 of an ordinary product, of the longest
description with 20 colors and of a product without a photo.
