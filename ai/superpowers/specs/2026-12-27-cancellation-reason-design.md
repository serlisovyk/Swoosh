# Reason of a cancellation (MY-984)

Date: 2026-12-27 · Status: approved

The first task of stage 6 of the [admin panel](2026-12-27-admin-panel-design.md). It adds to the
designs of [statuses](2026-12-24-order-statuses-design.md) and
[payments](2026-12-24-payments-design.md). **[proposed]** was a call of Claude; the author confirmed
it by approving this document.

## Intent

A buyer whose order is canceled learns only that it is. They can not tell a pair that ran out from a
mistake, and write to the shop. The person who cancels knows the reason: they write it, the buyer
reads it.

## Not doing

- The field in the panel: MY-986.
- A list of ready reasons. A reason for completing an order.
- A change of the reason later: the letter has already left.

## The API

| Operation                      | New                                             |
| ------------------------------ | ----------------------------------------------- |
| `changeOrderStatus(id, input)` | `input.reason`, a text or `null`; may be absent |
| `refundOrder(id, input)`       | `input`, may be absent, with the same `reason`  |

- **A refund takes a reason too. [proposed]** A paid order can be canceled only by a refund, so
  without it the reason would be missing exactly where the buyer has paid.
- The text is trimmed, at most 500 characters, `CANCELLATION_REASON_MAX_LENGTH` in `@swoosh/shared`.
  Longer is `TOO_LONG`, only spaces are `REQUIRED`, as in every text field.
- A reason where nothing is canceled is `VALIDATION_FAILED` with `reason: INVALID`, and nothing
  changes: with `COMPLETED`, and in a refund of an order that is not in processing. A refund pushed
  again is such a case: the order was canceled by the first call.
- A move that the status or the payment does not allow is refused as today, whatever the reason.
- `orders` gets `cancellation_reason`, a text or `null`. A migration adds it; older orders have
  `null`.

## Who sees it

`cancellationReason`, a text or `null`:

| Type           | Has it | Who gets this type                                    |
| -------------- | ------ | ----------------------------------------------------- |
| `AdminOrder`   | yes    | the staff                                             |
| `OrderDetails` | yes    | the buyer: `myOrder`, `orderByToken`; the staff: list |
| `Order`        | no     | the history of the buyer, the page after checkout     |
| `GuestOrder`   | no     | anyone: the text may name a person                    |

**The page of the order in the storefront shows it. [proposed]** The letter has a button "View
order", and that page would otherwise know less than the letter. Under the status: "Reason: <text>".
Without a reason the page is as today.

## The letter

```
Your order #10214 is now canceled.

Reason: the white pair in size 42 has run out.

[ View order ]
```

- Without a reason the letter is as today, to the letter.
- The text is shown as it was typed, line breaks included. Markup in it is not run.
- A paid order gets this letter at once and "Money returned" when the money is back, as today.
- When the shop cancels an order that was not paid in time, there is no reason: the letter already
  says why.

The privacy page says what an order keeps. It gets "the reason of a cancellation".

## Approaches

**The buyer in the storefront.**

- _On the page of the order as well._ Picked: one field and one line.
- _Only in the letter._ Less work, but a deleted letter takes the reason with it.

**Where it is stored.**

- _A column of the order._ Picked: an order is canceled at most once.
- _The journal of stage 8._ It is for the staff and comes later; the buyer needs the text now.

## Left to the builder

- Names of inputs and files by the rules in `ai/rules/`.
- How the reason travels from `refundOrder` to the cancellation.
