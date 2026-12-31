import { PROMO_CODE_STATE } from '../../constants'
import type { PromoCodeLimits, PromoCodeState } from '../../types'

export function toPromoCodeState(
  { isActive, expiresAt, maxUses, uses }: PromoCodeLimits,
  now = new Date(),
): PromoCodeState {
  if (!isActive) return PROMO_CODE_STATE.OFF

  if (expiresAt && new Date(expiresAt) <= now) return PROMO_CODE_STATE.EXPIRED

  if (maxUses !== null && uses >= maxUses) return PROMO_CODE_STATE.USED_UP

  return PROMO_CODE_STATE.ACTIVE
}
