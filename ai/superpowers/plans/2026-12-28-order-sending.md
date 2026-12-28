# Sending of an order (MY-987): plan

Spec: [order sending](../specs/2026-12-28-order-sending-design.md). Test first, each commit with its
tests.

1. `feat: add the status of a sent order`
   - `orders.enums.ts` (value, description), `orders.constants.ts` (transitions, barred payments,
     letter word), the migration by `pnpm db:generate`, `pnpm schema:write`.
   - `@swoosh/shared`: the label.
   - Type check of the apps: `blueOutline` in the `Badge` of `@swoosh/ui`, its variant in
     `apps/web`, the blue dot in `status-cell.module.css`.
   - Tests: moves and refusals through the API, unpaid online order, `statusCounts` with four.
2. `feat: cancel and refund a sent order`
   - `isCancellable` in `orders.utils.ts`, from the transitions; `refunds.service.ts` uses it in
     both places instead of `=== PROCESSING`.
   - Tests: a paid sent order refunded with a reason, stock and promo code back; a sent cash order
     canceled.
3. `feat: tell the buyer where a sent order waits`
   - Letter words by delivery method in `orders.constants.ts`; `shop` in the status letter:
     `order-letter.utils.ts`, `order-status.service.ts`, `email.types.ts`, the template.
   - Tests: subject and text of both letters, one letter for each step.
4. `docs:` `ai/map.md` or `apps/api/README.md` only where a line became wrong.

Check: `pnpm verify`, all integration tests through the script of the batch, by hand on `live_987`
the path of a courier and a pickup order with a forbidden move, and the look of the two letters.
