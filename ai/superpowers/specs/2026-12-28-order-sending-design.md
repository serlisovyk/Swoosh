# Sending of an order (MY-987)

Date: 2026-12-28 · Status: approved

The first task of stage 7 of the [admin panel](2026-12-27-admin-panel-design.md). It adds to the
design of [statuses](2026-12-24-order-statuses-design.md). **[author]** marks a decision of the
author, **[proposed]** a call of Claude that approving this document confirms.

## Intent

Between "placed" and "completed" a buyer hears nothing. They need to know that the parcel is on its
way or that the pairs wait in the shop.

## Not doing

- A tracking number, a link with a delivery service.
- The button in the panel (MY-989), the words and the shop in the storefront (MY-988).
- A move back from `SENT` to `PROCESSING`. **[proposed]**

## Statuses

One status, `SENT`, for both ways of delivery. **[author]**

| From \ to    | `PROCESSING` | `SENT` | `COMPLETED` | `CANCELLED` |
| ------------ | ------------ | ------ | ----------- | ----------- |
| `PROCESSING` | -            | yes    | yes         | yes         |
| `SENT`       | no           | -      | yes         | yes         |
| `COMPLETED`  | no           | no     | -           | no          |
| `CANCELLED`  | no           | no     | no          | -           |

The payment statuses that bar a move:

| To          | Barred                                                |
| ----------- | ----------------------------------------------------- |
| `SENT`      | `UNPAID`, `REFUNDING`, `REFUNDED`, `REFUND_FAILED`    |
| `COMPLETED` | the same, as today                                    |
| `CANCELLED` | `PAID`: such an order is canceled by a refund, as now |

- An order paid on receipt has no payment status and nothing bars it.
- A move that is not allowed is `VALIDATION_FAILED` with `status: INVALID`, as today. So a second
  `SENT` sends no second letter.
- A sent order is canceled like one in processing: `changeOrderStatus` or, when paid, `refundOrder`,
  both with a reason. **[author]** The pairs return to stock and the promo code gets its use back at
  once. **[proposed]**

## Labels

`ORDER_STATUS_LABELS` of `@swoosh/shared` gets `SENT: 'Sent'`. "Ready for pickup" comes to the
shared code with MY-988, its first reader. The words of the letters live in the API.

This task adds to the apps only what the type check asks: a blue outline badge in the storefront
(`blueOutline`, new in `@swoosh/ui`). The dot of the panel is blue too. **[proposed]** Until MY-988
a sent pickup order reads "Sent"; until MY-989 the panel has no tab for sent orders, "All" counts
them.

## The letters

One letter for the move to `SENT`, built as the letter of any status.

Courier, subject `Order #10214: on its way`:

```
Your order #10214 is now on its way.

[ View order ]
```

Pickup, subject `Order #10214: ready for pickup`:

```
Your order #10214 is now ready for pickup.

Store: Swoosh Central, 12 Central Street
Daily from 10 AM to 10 PM

[ View order ]
```

- The words are a table by delivery method and status in the API; the template has no branch on the
  delivery: it prints the shop when it gets one, and only a `SENT` pickup order gives one.
- The name and address are the ones saved in the order. The hours are those of the shop of that name
  in `PICKUP_SHOPS`; a shop that is gone has no hours line. **[proposed]**
- The letters of completion, cancellation and payment do not change.

## Data

A migration adds `SENT` to `order_status`; no row changes. Checked on a database: it runs inside the
transaction of drizzle, old orders stay as they were. One limit: a later migration applied in the
same run can not use the value `SENT` (PostgreSQL refuses), so none does.
