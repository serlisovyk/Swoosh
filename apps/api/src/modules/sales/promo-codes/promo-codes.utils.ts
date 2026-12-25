import type { AppliedPromoCode } from './promo-codes.models'
import { PROMO_CODE_PROBLEM, type PromoCodeProblem } from './promo-codes.enums'
import type { PromoCodeRow } from './promo-codes.types'

export function normalizePromoCode(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim().toUpperCase()
}

export function toAppliedPromoCode(
  promoCode: PromoCodeRow,
  fullPriceSum: number,
  now: Date,
): AppliedPromoCode {
  const { code } = promoCode

  const problem = findProblem(promoCode, fullPriceSum, now)

  if (problem) return { code, discount: 0, problem }

  const discount = toDiscount(promoCode, fullPriceSum)

  return { code, discount, problem: null }
}

function findProblem(
  { isActive, expiresAt, maxUses, uses, minimumSum }: PromoCodeRow,
  fullPriceSum: number,
  now: Date,
): PromoCodeProblem | undefined {
  if (!isActive) return PROMO_CODE_PROBLEM.SWITCHED_OFF

  if (expiresAt && expiresAt <= now) return PROMO_CODE_PROBLEM.EXPIRED

  if (maxUses !== null && uses >= maxUses) return PROMO_CODE_PROBLEM.USED_UP

  if (fullPriceSum === 0) return PROMO_CODE_PROBLEM.NO_FULL_PRICE_ITEMS

  if (minimumSum !== null && fullPriceSum < minimumSum) {
    return PROMO_CODE_PROBLEM.BELOW_MINIMUM
  }

  return
}

function toDiscount(
  { percent, amount }: PromoCodeRow,
  fullPriceSum: number,
): number {
  if (percent !== null) return Math.round((fullPriceSum * percent) / 100)

  return Math.min(amount ?? 0, fullPriceSum)
}
