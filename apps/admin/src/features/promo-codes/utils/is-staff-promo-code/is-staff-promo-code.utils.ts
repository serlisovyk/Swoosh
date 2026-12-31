import type { PromoCodeRow, ShownPromoCode } from '../../types'

export function isStaffPromoCode(
  promoCode: ShownPromoCode,
): promoCode is PromoCodeRow {
  return 'code' in promoCode
}
