import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, PromoCodeOverrides } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createPromoCode(
  code: string,
  overrides: PromoCodeOverrides = {},
) {
  return {
    __typename: 'PromoCode' as const,
    id: code.toLowerCase(),
    code,
    percent: 10 as number | null,
    amount: null,
    expiresAt: null,
    minimumSum: null,
    maxUses: null,
    uses: 0,
    isActive: true,
    ...overrides,
  }
}

export const SALE = createPromoCode('SALE10', {
  minimumSum: 10_000,
  expiresAt: '2099-01-15T18:00:15.000Z',
  maxUses: 100,
  uses: 3,
})

export const OLD = createPromoCode('OLD15', {
  percent: null,
  amount: 1500,
  expiresAt: '2020-01-01T00:00:00.000Z',
})

export const SPENT = createPromoCode('SPENT', { maxUses: 5, uses: 5 })

export const OFF = createPromoCode('GONE', {
  expiresAt: '2020-01-01T00:00:00.000Z',
  isActive: false,
})

export const SHOP_PROMO_CODES = [SALE, OLD, SPENT, OFF]

export function createPromoCodesAnswer(
  items = SHOP_PROMO_CODES,
  total = items.length,
) {
  return { data: { promoCodes: { total, items } } }
}

export function createGuestPromoCodesAnswer(items = SHOP_PROMO_CODES) {
  const hidden = items.map(({ code, ...promoCode }) => ({
    ...promoCode,
    __typename: 'GuestPromoCode' as const,
  }))

  return { data: { guestPromoCodes: { total: hidden.length, items: hidden } } }
}

export function stubPromoCodesApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const promoCodes =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  promoCodes.mockReturnValue(createPromoCodesAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'PromoCodes') return promoCodes(variables)

    if (operationName === 'GuestPromoCodes') {
      return createGuestPromoCodesAnswer()
    }

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, promoCodes, change, getOperationNames }
}

export async function findPromoCodeRow(code: string) {
  const cell = await screen.findByText(code)
  const row = cell.closest('tr')

  if (!row) throw new Error(`No row of ${code}`)

  return within(row)
}
