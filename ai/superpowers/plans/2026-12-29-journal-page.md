# Plan: the journal page of the panel (MY-991)

No spec of its own: what a person sees is set by the task, the author's decisions below and the
[spec of the journal](../specs/2026-12-29-staff-journal-design.md). No change in `apps/api`.

## Behavior

- `/journal`: entries with time, person ("Shop" without an author), action, subject and changes,
  newest first, 20 to a page. An order is a link, a product is text.
- Filters by person (`journalAuthors`) and, for an administrator, by section; they and the page are
  kept in the address. A wrong value of the address is dropped.
- Loading, "No entries yet", "No entries match" with a way to clear, an error with a retry. Below
  768px a row is a card.
- A change reads `Price: $139 → $119`; null on one side is `nothing`; null on both is
  `Note changed`. A code or a field the panel does not know is shown as it is.
- A guest has no "Journal" in the menu, its address says that it is for the staff, and nothing of
  the journal is requested.
- The page of an order shows the staff its latest 20 entries under the sums and the comment. It is
  read anew when the status, the payment or the note of the order changes: its `key` is made of
  them, so the actions stay as they are.

## Order of work

Each step is test first and one commit.

1. Move to `shared` what both features need: the date with its time, the notice of a list and the
   number of the last page; the words of a gender go to `@swoosh/shared`.
2. `features/journal`: requests, address, texts of a change, the list; its page, route and menu.
3. The history of an order in `order-content.tsx`.
4. `apps/web/e2e/panel-journal.e2e.spec.ts`: a status changed in the panel is in the history and in
   the journal, and the entry leads back to the order.
5. Docs: `apps/admin/README.md`, `ai/map.md`.

## Check

`pnpm verify`, the browser tests, and by hand: the panel at 360, 768, 1280 and 1440px as an
administrator, a manager and a guest, on a database of its own.
