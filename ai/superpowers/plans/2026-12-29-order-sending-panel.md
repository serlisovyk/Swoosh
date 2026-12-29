# Sending an order from the panel (MY-989): plan

Spec: [design](../specs/2026-12-29-order-sending-panel-design.md). All in
`apps/admin/src/features/orders`; each step starts with its test and is one commit.

1. Labels by delivery: `ORDER_STATUS_LABELS_BY_DELIVERY` in `status-cell` and `toStatusChange`.
2. The action: `ORDER_ACTION.SEND` in `order-actions.constants.ts`, its texts by delivery,
   `toOrderActions`, `toActionWarning`, `use-order-action.ts`, `order-actions` and its dialog.
3. `order-payment`: "To pay" for every open order, by `isOpenOrder`.
4. The tab: `STATUS_OPTIONS`; `apps/web/e2e/panel-orders.e2e.spec.ts` sends an order before it
   completes it.
5. Docs: `apps/admin/README.md`.

Check: `pnpm verify`, the database and browser tests, and the panel by eye at 360, 768, 1280 and
1440 px with a courier, a pickup, an unpaid online order and a guest.
