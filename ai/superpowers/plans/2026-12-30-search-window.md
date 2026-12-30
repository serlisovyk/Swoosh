# The search window of the panel (MY-1007)

Spec: [design](../specs/2026-12-30-search-window-design.md).

## Order of work

1. `packages/shared`: `SEARCH_TEXT_MIN_LENGTH` and `SEARCH_TEXT_MAX_LENGTH` in the field limits;
   `apps/api/src/modules/search` takes them from there. The schema does not change.
2. `packages/ui`: `Dialog` gets `isFullOnNarrow`, and `useModal` puts the focus on the element with
   `data-autofocus`, which React cannot ask for with `autoFocus` before the window is open. Tests
   and a story.
3. `apps/admin/src/features/search`:
   - `graphql/`, `queries/`: `adminSearch` and `guestSearch`, one hook each;
   - `utils/`: the answer as groups of results with their lines and links;
   - `hooks/`: the text after a pause (`SEARCH_DELAY_MS` of `shared/list`), the chosen result and
     its keys, the shortcut;
   - `components/`: the button with its window, the panel with the field, the results, the states.
4. `shared/layout`: the shell gets `searchButton` next to the bell; `StaffGate` passes it.
   `features/products` gives `toProductState` and `STATE_LABELS` through its index.
5. `oxlint.config.ts`: the combobox and its listbox are roles without a tag, so
   `jsx-a11y/prefer-tag-over-role` is off for these components, as for `Select` of `ui`.
6. Browser test `panel-search.e2e.spec.ts`; `ai/map.md`.

## Tests

Each step test first. Panel tests run the whole app with a stubbed API, as the bell does. The
browser test runs on a desktop and on a phone.

## Check

`pnpm verify`, `pnpm test:e2e`, and a look at 360, 390, 768, 1440 px in the browser.
