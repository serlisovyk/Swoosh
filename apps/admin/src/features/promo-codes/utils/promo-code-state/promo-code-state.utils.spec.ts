import { describe, expect, test } from '@jest/globals'
import { toPromoCodeState } from './promo-code-state.utils'

const NOW = new Date('2027-01-01T12:00:00.000Z')

const FITTING = {
  isActive: true,
  expiresAt: null,
  maxUses: null,
  uses: 0,
}

describe('toPromoCodeState', () => {
  test.each([
    ['ACTIVE', {}],
    ['ACTIVE', { expiresAt: '2027-01-01T12:00:01.000Z', maxUses: 2, uses: 1 }],
    ['EXPIRED', { expiresAt: '2027-01-01T12:00:00.000Z' }],
    ['USED_UP', { maxUses: 2, uses: 2 }],
    ['EXPIRED', { expiresAt: '2026-01-01T00:00:00.000Z', maxUses: 1, uses: 1 }],
    ['OFF', { isActive: false, expiresAt: '2026-01-01T00:00:00.000Z' }],
  ])('tells %s of %j', (state, changes) => {
    expect(toPromoCodeState({ ...FITTING, ...changes }, NOW)).toBe(state)
  })
})
