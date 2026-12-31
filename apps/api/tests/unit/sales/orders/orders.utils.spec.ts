import { describe, expect, test } from '@jest/globals'
import {
  findStatusSources,
  isCancellable,
  toOrder,
  toOrderDetails,
  toOrderNumber,
  toPaymentStatus,
  toSentShop,
  type OrderRow,
} from '@/modules/sales/orders'

describe('findStatusSources', () => {
  test.each([
    ['SENT' as const, ['PROCESSING']],
    ['COMPLETED' as const, ['PROCESSING', 'SENT']],
    ['CANCELLED' as const, ['PROCESSING', 'SENT']],
    ['PROCESSING' as const, []],
  ])('lets an order reach %s from %j only', (status, sources) => {
    expect(findStatusSources(status)).toEqual(sources)
  })
})

describe('isCancellable', () => {
  test.each([
    ['PROCESSING' as const, true],
    ['SENT' as const, true],
    ['COMPLETED' as const, false],
    ['CANCELLED' as const, false],
  ])('of a %s order is %s', (status, expected) => {
    expect(isCancellable(status)).toBe(expected)
  })
})

describe('toOrderNumber', () => {
  test.each([
    ['10001', 10_001],
    ['0', 0],
    ['999999999', 999_999_999],
  ])('reads %s', (text, number) => {
    expect(toOrderNumber(text)).toBe(number)
  })

  test.each(['1000000000', '#10001', '10 001', '-1', '1e3', 'Jane', ''])(
    'reads nothing from "%s"',
    (text) => {
      expect(toOrderNumber(text)).toBeUndefined()
    },
  )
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

const SHOP_ID = '00000000-0000-4000-8000-000000000003'

const NO_HOURS = new Map<string, string>()

const HOURS = new Map([[SHOP_ID, 'Daily from 11 AM to 9 PM']])

const order: OrderRow = {
  id: '00000000-0000-4000-8000-000000000001',
  number: 10_001,
  requestId: '00000000-0000-4000-8000-000000000002',
  accessToken: 'token',
  userId: null,
  status: 'PROCESSING',
  paymentMethod: 'CASH',
  paymentStatus: null,
  deliveryMethod: 'PICKUP',
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  phone: '12025550123',
  comment: null,
  shopId: null,
  shopName: 'Central',
  shopAddress: '1 Main Street',
  company: null,
  region: null,
  city: null,
  street: null,
  house: null,
  postalCode: null,
  promoCode: null,
  promoCodeId: null,
  promoDiscount: 0,
  deliveryPrice: 0,
  createdAt: new Date('2026-12-27T10:00:00Z'),
  statusChangedAt: null,
  statusChangedBy: null,
  note: 'Call before noon',
  noteVersion: 2,
  cancellationReason: 'The pair has run out',
  paymentStatusCheckedAt: new Date('2026-12-27T10:00:00Z'),
}

const saved = { order, items: [] }

describe('the note of the staff', () => {
  test.each([
    ['of a buyer', toOrder(saved, NO_HOURS)],
    ['with its details', toOrderDetails(saved, NO_HOURS, new Map(), new Map())],
  ])('is left out of the order %s', (_, result) => {
    expect(result).not.toHaveProperty('note')
    expect(result).not.toHaveProperty('noteVersion')
  })
})

describe('the reason of a cancellation', () => {
  test('is given with the details of an order', () => {
    const details = toOrderDetails(saved, NO_HOURS, new Map(), new Map())

    expect(details.cancellationReason).toBe('The pair has run out')
  })

  test('is left out of the short order', () => {
    expect(toOrder(saved, NO_HOURS)).not.toHaveProperty('cancellationReason')
  })
})

describe('the shop of an order', () => {
  test.each([
    ['has the hours of its open shop', SHOP_ID, 'Daily from 11 AM to 9 PM'],
    ['has no hours without the id of its shop', null, null],
  ])('%s', (_name, shopId, openingHours) => {
    const details = toOrderDetails(
      { order: { ...order, shopId }, items: [] },
      HOURS,
      new Map(),
      new Map(),
    )

    expect(details.shop).toEqual({
      name: 'Central',
      address: '1 Main Street',
      openingHours,
    })
  })

  test('is left out of a courier order', () => {
    const courierOrder = { ...order, shopName: null, shopAddress: null }
    const courierSaved = { order: courierOrder, items: [] }

    expect(toOrder(courierSaved, NO_HOURS).shop).toBeNull()
  })
})

describe('toSentShop', () => {
  const sent: OrderRow = {
    ...order,
    status: 'SENT',
    shopId: SHOP_ID,
    shopName: 'Swoosh Garden',
    shopAddress: '45 Garden Street',
  }

  test('gives the saved shop with the hours of that shop', () => {
    expect(toSentShop(sent, HOURS)).toEqual({
      name: 'Swoosh Garden',
      address: '45 Garden Street',
      openingHours: 'Daily from 11 AM to 9 PM',
    })
  })

  test('gives no hours of a closed shop', () => {
    expect(toSentShop(sent, NO_HOURS)).toEqual({
      name: 'Swoosh Garden',
      address: '45 Garden Street',
      openingHours: null,
    })
  })

  test.each([
    ['an order that is not sent', { status: 'COMPLETED' as const }],
    ['a courier order', { shopName: null, shopAddress: null }],
  ])('gives no shop for %s', (_name, changes) => {
    expect(toSentShop({ ...sent, ...changes }, HOURS)).toBeUndefined()
  })
})
