import { StatusDot } from '@/shared/components'
import { toProductState } from '../../utils/product-state'
import { STATE_LABELS, STATE_TONES } from '../../constants'
import type { ProductCellProps } from '../../types'

export function StateCell({ product }: ProductCellProps) {
  const state = toProductState(product)

  return <StatusDot tone={STATE_TONES[state]}>{STATE_LABELS[state]}</StatusDot>
}
