import { describe, expect, test } from '@jest/globals'
import type { PromoCodeRow } from '@/modules/sales/promo-codes/promo-codes.types'
import { toAppliedPromoCode } from '@/modules/sales/promo-codes/promo-codes.utils'

const NOW = new Date('2027-01-01T00:00:00Z')

function createPromoCode(changes: Partial<PromoCodeRow> = {}): PromoCodeRow {
  return {
    id: 'id',
    code: 'SAVE',
    percent: 10,
    amount: null,
    expiresAt: null,
    minimumSum: null,
    maxUses: null,
    uses: 0,
    isActive: true,
    createdAt: NOW,
    ...changes,
  }
}

describe('toAppliedPromoCode', () => {
  test.each([
    [10, 10_000, 1000],
    [15, 10_001, 1500],
    [50, 10_001, 5001],
    [100, 10_001, 10_001],
  ])('takes %s percent of %s as %s', (percent, sum, discount) => {
    const applied = toAppliedPromoCode(createPromoCode({ percent }), sum, NOW)

    expect(applied).toEqual({ code: 'SAVE', discount, problem: null })
  })

  test.each([
    [500, 10_000, 500],
    [500, 300, 300],
  ])('takes %s cents of %s as %s', (amount, sum, discount) => {
    const promoCode = createPromoCode({ percent: null, amount })

    expect(toAppliedPromoCode(promoCode, sum, NOW).discount).toBe(discount)
  })

  test.each([
    ['SWITCHED_OFF', { isActive: false, expiresAt: NOW }, 0],
    ['EXPIRED', { expiresAt: NOW, maxUses: 1, uses: 1 }, 0],
    ['USED_UP', { maxUses: 2, uses: 2 }, 0],
    ['USED_UP', { maxUses: 1, uses: 2 }, 100],
    ['NO_FULL_PRICE_ITEMS', { minimumSum: 100 }, 0],
    ['BELOW_MINIMUM', { minimumSum: 101 }, 100],
  ])('gives nothing with the problem %s', (problem, changes, sum) => {
    const applied = toAppliedPromoCode(createPromoCode(changes), sum, NOW)

    expect(applied).toEqual({ code: 'SAVE', discount: 0, problem })
  })

  test('fits up to each of its limits', () => {
    const promoCode = createPromoCode({
      expiresAt: new Date(NOW.getTime() + 1),
      minimumSum: 100,
      maxUses: 2,
      uses: 1,
    })

    expect(toAppliedPromoCode(promoCode, 100, NOW).problem).toBeNull()
  })
})
