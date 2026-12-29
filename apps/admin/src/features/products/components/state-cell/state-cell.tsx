import { StatusDot } from '@/shared/components'
import { PRODUCT_STATE, STATE_LABELS, STATE_TONES } from '../../constants'
import type { ProductCellProps } from '../../types'

export function StateCell({ product }: ProductCellProps) {
  const state = product.isWithdrawn
    ? PRODUCT_STATE.WITHDRAWN
    : PRODUCT_STATE.ON_SALE

  return <StatusDot tone={STATE_TONES[state]}>{STATE_LABELS[state]}</StatusDot>
}
