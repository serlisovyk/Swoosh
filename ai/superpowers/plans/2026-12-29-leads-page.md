# Plan: the page "Leads" of the panel (MY-993)

[Spec](../specs/2026-12-29-leads-page-design.md). No change in `apps/api`, no new dependency.

## Shape

`features/leads` serves both kinds. Their requests give the answer the same names (`leads`, `lead`),
so one table of documents by kind replaces a second copy of every hook and component.

What the page shares with the orders moves to `shared` first, each in a commit of its own: the note
of the staff, the record page (section, columns, back link, not found, loading), the confirmation
dialog, the parts of a list (status tabs, status dot, row link). The history of the journal takes
any subject.

## Order of work

Each step is test first and one commit.

1. The moves above.
2. The lists: requests, address, table, tabs, search; pages, routes, menu.
3. The guest.
4. The page of a request: status, contacts, note, history, removal.
5. The journal: the name of a request in local time and its link.
6. The two lines of the privacy page.
7. `apps/web/e2e/panel-leads.e2e.spec.ts`: a request sent from the storefront is handled and deleted
   in the panel.
8. Docs: `apps/admin/README.md`, `ai/map.md`.

## Check

`pnpm verify`, the browser tests, and by hand: the panel at 360, 390, 768, 1024 and 1440px by mouse
and keyboard with axe, on a database of its own.
