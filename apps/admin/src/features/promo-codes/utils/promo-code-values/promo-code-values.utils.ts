import type { PromoCodeInput } from '@/shared/graphql/generated'
import { formatCents, toCents } from '@/shared/utils'
import { DISCOUNT_KIND } from '../../constants'
import type { PromoCodeFormValues, PromoCodeRow } from '../../types'
import { toDateTimeInput, toExpiresAt } from '../date-time-input'

export function toFormValues(
  promoCode: PromoCodeRow | undefined,
): PromoCodeFormValues {
  const {
    code = '',
    percent = null,
    amount = null,
    minimumSum = null,
    expiresAt = null,
    maxUses = null,
    isActive = true,
  } = promoCode ?? {}

  const isAmount = amount !== null

  return {
    code,
    discount: isAmount ? DISCOUNT_KIND.AMOUNT : DISCOUNT_KIND.PERCENT,
    percent: percent === null ? '' : String(percent),
    amount: amount === null ? '' : formatCents(amount),
    minimumSum: minimumSum === null ? '' : formatCents(minimumSum),
    expiresAt: expiresAt ? toDateTimeInput(expiresAt) : '',
    maxUses: maxUses === null ? '' : String(maxUses),
    isActive,
  }
}

export function toPromoCodeInput(
  values: PromoCodeFormValues,
  savedExpiresAt: string | null | undefined,
): PromoCodeInput {
  const { code, discount, percent, amount, isActive } = values

  const isPercent = discount === DISCOUNT_KIND.PERCENT
  const amountInCents = toCents(amount) ?? null
  const minimumSum = toCents(values.minimumSum.trim()) ?? null
  const maxUses = values.maxUses.trim()

  return {
    code,
    percent: isPercent ? Number(percent.trim()) : null,
    amount: isPercent ? null : amountInCents,
    minimumSum,
    expiresAt: toExpiresAt(values.expiresAt, savedExpiresAt),
    maxUses: maxUses ? Number(maxUses) : null,
    isActive,
  }
}
