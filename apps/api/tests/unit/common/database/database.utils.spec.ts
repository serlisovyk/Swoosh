import { describe, expect, test } from '@jest/globals'
import { requireInsertedRow } from '@/common/database'

describe('requireInsertedRow', () => {
  test('gives the row that the insert returned', () => {
    expect(requireInsertedRow([{ id: 'first' }], 'order')).toEqual({
      id: 'first',
    })
  })

  test('says what was not inserted', () => {
    expect(() => requireInsertedRow([], 'promo code')).toThrow(
      'No promo code was inserted',
    )
  })
})
