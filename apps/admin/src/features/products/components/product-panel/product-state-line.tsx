import { StatusDot } from '@/shared/components'
import { toProductState } from '../../utils/product-state'
import {
  NEW_PRODUCT_STATE_LABEL,
  STATE_LABELS,
  STATE_TONES,
} from '../../constants'
import type { ProductStateLineProps } from '../../types'
import styles from './product-state-line.module.css'

export function ProductStateLine({ ref, product }: ProductStateLineProps) {
  const state = product && toProductState(product)
  const tone = state ? STATE_TONES[state] : 'grey'
  const label = state ? STATE_LABELS[state] : NEW_PRODUCT_STATE_LABEL

  return (
    <p ref={ref} tabIndex={-1} className={styles.state}>
      <StatusDot tone={tone}>{label}</StatusDot>
    </p>
  )
}
