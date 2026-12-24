# Unpaid Orders Plan

**Goal:** an abandoned payment frees its pairs, and a lost notification does not lose a payment.
Linear: MY-863. Behavior: `ai/superpowers/specs/2026-12-24-payments-design.md`.

## Choices

- **One job** every 5 minutes, in `modules/payments`, in two steps: first it asks Stripe about the
  open payments, then it cancels the overdue orders. The second step calls nothing: an order with an
  open payment is one that Stripe has not answered about, or whose page is still good, and it stays.
- **A page that is good is only read.** A payment whose hour is over, or whose session Stripe no
  longer holds open, goes through `PaymentsService.settle`, which `payOrder` already uses.
- **No new page after 2 hours**, so an order is held 3 hours at most.
- **The race with a payment:** the cancellation locks the order and checks again that it is unpaid
  and has no open payment, the same lock that `payOrder` and the notification take.
- **One failure does not stop the run:** each payment and each order is handled by itself. Both
  lists are bounded, the oldest first; the next run takes the rest.
- **Without keys** the job does nothing.

## Order of work

1. `payOrder` gives no new page to an order older than 2 hours.
2. The job finds payments without a notification.
3. The job cancels overdue orders: `OrderPaymentService` finds them and cancels with no author.
4. Map, README, the decision about Stripe.

Tests of each step are in `payments.integration.spec.ts`, on the fake of Stripe; the races are held
by a lock on the order.
