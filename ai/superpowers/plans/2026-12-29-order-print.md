# Plan: printing an order (MY-983)

[Spec](../specs/2026-12-29-order-print-design.md). Only `@media print` in CSS Modules and
`window.print()`.

1. Tests first. `order-actions.spec.tsx`: "Print" calls `window.print` for a finished order.
   `panel-orders.e2e.spec.ts`: under `emulateMedia({ media: 'print' })` the note, the history, the
   author of the status, the menu and the buttons are hidden; the logo, the buyer, the pairs and the
   sums are visible; the title has the number.
2. `order-actions`: the "Print" button; the row of buttons is off paper.
3. Off paper: the side menu, the top bar, the guest bar, the way back, the change of the status, the
   history and the note on the page of an order, the dot of the status, the toasts, an open drawer
   or dialog (`ui`).
4. On paper: the logo (`Logo` exported by `shared/layout`), one column with payment, buyer and
   delivery above the pairs. A column is a block on paper: in a grid Chrome puts what follows the
   table over its last rows once the table head repeats.
5. `ui` table: its wide layout on paper too, rows that do not break.
6. `apps/admin/README.md`, `apps/web/README.md`.

Check: PDFs of one pair, twenty pairs, a guest and a canceled order made by Playwright and read.
