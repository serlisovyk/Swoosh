import { formatPrice } from '@swoosh/shared'
import { HIDDEN_TEXT } from '@/shared/constants'
import type { ShownPromoCode } from '../../types'

export function toCodeText(promoCode: ShownPromoCode): string {
  if ('code' in promoCode) return promoCode.code

  return HIDDEN_TEXT
}

export function toDiscountText({ percent, amount }: ShownPromoCode): string {
  if (percent !== null) return `${percent}%`

  return formatPrice(amount ?? 0)
}

export function toUsesText({ uses, maxUses }: ShownPromoCode): string {
  if (maxUses === null) return String(uses)

  return `${uses} of ${maxUses}`
}
