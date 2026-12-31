import { describe, expect, test } from '@jest/globals'
import {
  JournalField,
  OrderStatus,
  PaymentStatus,
} from '@/shared/graphql/generated'
import { readLabel, toChangeLines } from './change-text.utils'

function toText(
  field: JournalField,
  before: string | null,
  after: string | null,
  detail: string | null = null,
) {
  const [line] = toChangeLines([{ field, detail, before, after }])

  return line?.text
}

describe('toChangeLines', () => {
  test.each([
    [
      JournalField.STATUS,
      OrderStatus.PROCESSING,
      OrderStatus.CANCELLED,
      'Status: Processing → Cancelled',
    ],
    [
      JournalField.PAYMENT_STATUS,
      PaymentStatus.PAID,
      PaymentStatus.REFUNDING,
      'Payment: Paid → Being refunded',
    ],
    [JournalField.PRICE, '13900', '11950', 'Price: $139 → $119.50'],
    [JournalField.OLD_PRICE, null, '13900', 'Old price: nothing → $139'],
    [JournalField.OLD_PRICE, '13900', null, 'Old price: $139 → nothing'],
    [JournalField.IS_WITHDRAWN, 'false', 'true', 'Taken off sale: No → Yes'],
    [JournalField.GENDER, 'MEN', 'UNISEX', 'Gender: Men → Unisex'],
    [JournalField.CATEGORY, 'Running', 'Trail', 'Category: Running → Trail'],
    [JournalField.NOTE, null, null, 'Note changed'],
    [JournalField.CANCELLATION_REASON, null, null, 'Cancellation reason given'],
    [JournalField.CODE, 'SALE10', 'SALE15', 'Code: SALE10 → SALE15'],
    [JournalField.PERCENT, '10', null, 'Percent: 10 → nothing'],
    [JournalField.AMOUNT, null, '1500', 'Amount: nothing → $15'],
    [JournalField.MINIMUM_SUM, '10000', null, 'Minimum sum: $100 → nothing'],
    [JournalField.MAX_USES, null, '100', 'Uses limit: nothing → 100'],
    [JournalField.IS_ACTIVE, 'true', 'false', 'Switched on: Yes → No'],
    [JournalField.ROLE, 'USER', 'MANAGER', 'Role: Customer → Manager'],
    [
      JournalField.EMAIL,
      null,
      'jane@example.com',
      'Email: nothing → jane@example.com',
    ],
    [JournalField.COURIER_PRICE, '1000', '1200', 'Courier price: $10 → $12'],
    [JournalField.IS_OPEN, 'true', 'false', 'Open: Yes → No'],
  ])('words a change of %s from %s to %s', (field, before, after, text) => {
    expect(toText(field, before, after)).toBe(text)
  })

  test('words the end of a promo code as a date and a time', () => {
    const end = new Date(2027, 0, 15, 18).toISOString()

    expect(toText(JournalField.EXPIRES_AT, null, end)).toMatch(
      /^Ends: nothing → Jan 15, 2027, 6:00\sPM$/,
    )
  })

  test('names the part that changed', () => {
    expect(toText(JournalField.STOCK, '3', '5', 'White, 42.5')).toBe(
      'Stock (White, 42.5): 3 → 5',
    )
  })

  test('gives each line a key of its own', () => {
    const lines = toChangeLines(
      ['White, 42', 'White, 43'].map((detail) => ({
        field: JournalField.STOCK,
        detail,
        before: '1',
        after: '2',
      })),
    )

    expect(new Set(lines.map((line) => line.id)).size).toBe(2)
  })
})

describe('readLabel', () => {
  test('reads the label of a code, the code itself without one', () => {
    expect(readLabel({ PAID: 'Paid' }, 'PAID')).toBe('Paid')
    expect(readLabel({ PAID: 'Paid' }, 'NEW')).toBe('NEW')
  })
})
