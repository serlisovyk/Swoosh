# Plan: actions with an order (MY-986)

Spec: [order actions](../specs/2026-12-29-order-actions-design.md). No change in `apps/api` or
`packages`.

## Order of work

Each step is test first and one commit.

1. `features/orders`: `constants/order-actions.constants.ts`, `utils/order-actions` (which actions
   an order takes, what a dialog says, unit tests), the mutations in `graphql/admin-order.graphql`,
   one hook for each in `queries/`, `hooks/use-order-action.ts` (send, toast, read the order anew
   after a refusal), `components/order-view/order-content/order-actions/` with the dialog inside.
   With it `shared/session`: the context of the panel says whether the visitor is an administrator.
   Test: `order-actions.spec.tsx` through the page: what is shown by status, payment and role, the
   variables sent, one request for two presses, a refusal, the guest.
2. `apps/web/e2e`: the panel as a server on port 5210 in `playwright.config.ts`, with `ADMIN_URL` of
   the API equal to it; `panel-orders.e2e.spec.ts` with its helper in `support/`, axe included.
3. Docs: `apps/admin/README.md`, `apps/web/README.md`, `ai/rules/testing.md`, `ai/map.md`.

## Check

`pnpm verify`, the browser tests, and by hand: the panel at 1280, 768, 390 and 360 pixels as the
staff and as a guest, on a database of its own.
