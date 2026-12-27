# Check of refunds without a notification (MY-985)

What happens to a refund that Stripe did not tell about. The design of
[online payment](2026-12-24-payments-design.md) holds: this one adds to it. No operation, letter or
status is new.

## The check

- Every 5 minutes, in a job of its own, the shop takes the orders whose `paymentStatus` is
  `REFUNDING` and has been so for 5 minutes, and asks Stripe about the refunds of each.
- The answer goes the way of a notification: `REFUNDED` with «Money returned», `REFUND_FAILED` with
  no letter, or nothing while the refund is still on its way.
- It only reads. It never makes a refund.
- Without keys, outside production, nothing is checked.

5 minutes are those of the check of payments. A notification of Stripe comes within seconds, and the
three tries of the job that makes the refund come a few minutes apart, so they are mostly over by
then.

## Turns

- A run takes at most 20 orders, the one asked about longest ago first. An order that was asked
  about goes to the end of the line, whatever the answer, so refunds that stay pending for days do
  not keep the later ones waiting.
- An order is due 5 minutes after it became `REFUNDING`, after `refundOrder` was called on it again,
  or after it was last asked about. The job runs on a grid of 5 minutes, so a turn comes after 5 to
  10 minutes.
- For that the order keeps the time its `paymentStatus` was last set or checked. It is in no answer
  of the API. Orders that exist at the migration count from it.

## Edge cases

| Case                                         | Result                                       |
| -------------------------------------------- | -------------------------------------------- |
| Stripe has no refund of the payment          | stays `REFUNDING`; the next turns ask again  |
| Stripe does not answer                       | stays as it was; the next turn asks again    |
| a check fails for one order                  | a warning in the log, the others are checked |
| a notification comes at the same time        | one outcome, one letter                      |
| a notification or a second check comes later | nothing changes                              |
| a refund made in the dashboard is pending    | checked too: the order is `REFUNDING`        |

A payment with an earlier failed refund and no new one is `REFUND_FAILED`, as after a notification.

No refund at Stripe means that the job that makes it is still waiting to be tried, or gave up and
left its failure in the log. The check can not tell which, and «Refund failed» would be a guess: the
staff pushes such a refund with `refundOrder` again.

## Not covered

- A refund pushed again whose job has not run when the check asks, because the turn was already
  taken or the queue is over 5 minutes behind: Stripe shows only the failed one, so the order says
  `REFUND_FAILED` until the new refund succeeds.
- A refund that succeeded and failed afterwards with no notification: the order stays `REFUNDED`.
- The return of rejected money, which changes no status of an order: its failure is logged only when
  a notification comes.
