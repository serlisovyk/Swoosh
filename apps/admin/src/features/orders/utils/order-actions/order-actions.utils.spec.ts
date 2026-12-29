import { describe, expect, test } from '@jest/globals'
import { OrderStatus, PaymentStatus } from '@/shared/graphql/generated'
import { ORDER_ACTION } from '../../constants'
import { toOrderActions } from './order-actions.utils'

const { PROCESSING, SENT, COMPLETED, CANCELLED } = OrderStatus
const { PAID, UNPAID, REFUNDING, REFUNDED, REFUND_FAILED } = PaymentStatus
const { SEND, COMPLETE, CANCEL, REFUND } = ORDER_ACTION

describe('toOrderActions', () => {
  test.each([
    [PROCESSING, null, [SEND, COMPLETE, CANCEL]],
    [SENT, null, [COMPLETE, CANCEL]],
    [COMPLETED, null, []],
    [CANCELLED, null, []],
    [PROCESSING, PAID, [SEND, COMPLETE, REFUND]],
    [SENT, PAID, [COMPLETE, REFUND]],
    [COMPLETED, PAID, [REFUND]],
    [CANCELLED, PAID, [REFUND]],
    [PROCESSING, UNPAID, [CANCEL]],
    [CANCELLED, UNPAID, []],
    [PROCESSING, REFUNDING, [CANCEL, REFUND]],
    [CANCELLED, REFUNDING, [REFUND]],
    [CANCELLED, REFUND_FAILED, [REFUND]],
    [PROCESSING, REFUNDED, [CANCEL]],
    [CANCELLED, REFUNDED, []],
  ])('offers for %s paid %s: %j', (status, paymentStatus, actions) => {
    expect(toOrderActions({ status, paymentStatus }, true)).toEqual(actions)
  })

  test('leaves out the refund for who may not make it', () => {
    const order = { status: PROCESSING, paymentStatus: PAID }

    expect(toOrderActions(order, false)).toEqual([SEND, COMPLETE])
  })
})
