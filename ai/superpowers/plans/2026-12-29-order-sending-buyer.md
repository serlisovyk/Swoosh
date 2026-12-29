# Sent order for a buyer: plan (MY-988)

[Spec](../specs/2026-12-29-order-sending-buyer-design.md).

1. API: `OrderShop.openingHours`. One function, `toOrderShop` in `orders.utils.ts`, gives the shop
   of an order with its hours; `toSentShop` of the letters uses it. `pnpm schema:write`. Tests: the
   unit test of the utils, an integration test of the order of an account.
2. Shared: `ORDER_STATUS_LABELS_BY_DELIVERY`, a label per delivery method and status.
   `ORDER_STATUS_LABELS` stays for the panel.
3. Web: the badge takes the delivery method; `MyOrders` asks for it. Tests of the history and of
   both pages of an order.
4. Web: the hours in `order-recipient.tsx`, `openingHours` in the fragment of the page.
5. Web: a test that a sent order has no payment.
6. Check: all checks of `AGENTS.md`, then the pages in a browser at 1280, 768, 390 and 360 px.
