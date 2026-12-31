import {
  FIELD_ERROR_CODE,
  PRICE_MAX,
  PROMO_CODE_MAX_LENGTH,
  PROMO_CODE_PERCENT_MAX,
  PROMO_CODE_USES_MAX,
} from '@swoosh/shared'
import { toCents } from '@/shared/utils'
import { WHOLE_NUMBER_PATTERN } from '../constants'

function isWholeUpTo(text: string, max: number): boolean {
  const number = Number(text)

  return WHOLE_NUMBER_PATTERN.test(text) && number >= 1 && number <= max
}

export function checkCode(code: string) {
  if (code.trim().length > PROMO_CODE_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkPercent(percent: string) {
  if (!isWholeUpTo(percent.trim(), PROMO_CODE_PERCENT_MAX)) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkAmount(amount: string) {
  const cents = toCents(amount)

  if (cents === undefined || cents < 1 || cents > PRICE_MAX) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkMinimumSum(minimumSum: string) {
  if (!minimumSum.trim()) return

  return checkAmount(minimumSum)
}

export function checkMaxUses(maxUses: string) {
  const text = maxUses.trim()

  if (!text) return

  if (!isWholeUpTo(text, PROMO_CODE_USES_MAX)) return FIELD_ERROR_CODE.INVALID
}

export function checkExpiresAt(expiresAt: string) {
  const isUnreadable = Number.isNaN(new Date(expiresAt).getTime())

  if (expiresAt && isUnreadable) return FIELD_ERROR_CODE.INVALID
}
