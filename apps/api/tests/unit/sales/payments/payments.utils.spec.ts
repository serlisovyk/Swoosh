import { describe, expect, test } from '@jest/globals'
import { toRefundStatus, toStripeAddress } from '@/modules/sales/payments'

function refunds(...entries: [number, string][]) {
  return entries.map(([amount, status]) => ({ amount, status }))
}

describe('toRefundStatus', () => {
  test.each([
    ['nothing', refunds(), 'PAID', undefined],
    ['the whole sum', refunds([100, 'succeeded']), 'PAID', 'REFUNDED'],
    [
      'two parts',
      refunds([40, 'succeeded'], [60, 'succeeded']),
      'PAID',
      'REFUNDED',
    ],
    ['a part', refunds([40, 'succeeded']), 'PAID', undefined],
    ['a pending sum', refunds([100, 'pending']), 'PAID', 'REFUNDING'],
    [
      'a sum that waits for the buyer',
      refunds([100, 'requires_action']),
      'PAID',
      'REFUNDING',
    ],
    ['a failure', refunds([100, 'failed']), 'REFUNDING', 'REFUND_FAILED'],
    ['a late failure', refunds([100, 'failed']), 'REFUNDED', 'REFUND_FAILED'],
    [
      'a canceled one',
      refunds([100, 'canceled']),
      'REFUNDING',
      'REFUND_FAILED',
    ],
    ['a failed part', refunds([40, 'failed']), 'PAID', undefined],
    [
      'a success after a failure',
      refunds([100, 'failed'], [100, 'succeeded']),
      'REFUND_FAILED',
      'REFUNDED',
    ],
    ['an old pending list', refunds([100, 'pending']), 'REFUNDED', undefined],
    [
      'a pending list after a failure',
      refunds([100, 'pending']),
      'REFUND_FAILED',
      undefined,
    ],
  ] as const)('with %s', (_name, made, current, status) => {
    expect(toRefundStatus(made, 100, current)).toBe(status)
  })
})

describe('toStripeAddress', () => {
  test('changes nothing without an address', () => {
    expect(toStripeAddress(undefined)).toEqual({})
  })

  test.each([
    ['http://localhost:4120', 'http', 'localhost', '4120'],
    ['http://stripe.test', 'http', 'stripe.test', 80],
    ['https://stripe.test', 'https', 'stripe.test', 443],
  ])('splits %s for the SDK', (apiUrl, protocol, host, port) => {
    expect(toStripeAddress(apiUrl)).toEqual({ protocol, host, port })
  })
})
