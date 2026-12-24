import { describe, expect, test } from '@jest/globals'
import {
  findStatusSources,
  toPaymentStatus,
} from '@/modules/sales/orders/orders.utils'

describe('findStatusSources', () => {
  test.each([
    ['COMPLETED' as const, ['PROCESSING']],
    ['CANCELLED' as const, ['PROCESSING']],
    ['PROCESSING' as const, []],
  ])('lets an order reach %s from %j only', (status, sources) => {
    expect(findStatusSources(status)).toEqual(sources)
  })
})

describe('toPaymentStatus', () => {
  test.each([
    ['ONLINE' as const, 50, 'UNPAID'],
    ['ONLINE' as const, 49, null],
    ['ONLINE' as const, 0, null],
    ['CASH' as const, 9000, null],
    ['CARD_ON_RECEIPT' as const, 9000, null],
  ])('of a %s order of %d cents is %s', (method, total, status) => {
    expect(toPaymentStatus(method, total)).toBe(status)
  })
})
