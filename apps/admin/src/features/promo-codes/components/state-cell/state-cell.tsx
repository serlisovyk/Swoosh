import { StatusDot } from '@/shared/components'
import { toPromoCodeState } from '../../utils/promo-code-state'
import { STATE_LABELS, STATE_TONES } from '../../constants'
import type { PromoCodeCellProps } from '../../types'

export function StateCell({ promoCode }: PromoCodeCellProps) {
  const state = toPromoCodeState(promoCode)

  return <StatusDot tone={STATE_TONES[state]}>{STATE_LABELS[state]}</StatusDot>
}
