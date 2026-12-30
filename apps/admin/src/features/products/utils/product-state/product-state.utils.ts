import { PRODUCT_STATE } from '../../constants'
import type { ProductState, ProductStateSource } from '../../types'

export function toProductState({
  isWithdrawn,
  publishedAt,
}: ProductStateSource): ProductState {
  if (!isWithdrawn) return PRODUCT_STATE.ON_SALE

  if (!publishedAt) return PRODUCT_STATE.DRAFT

  return PRODUCT_STATE.WITHDRAWN
}
