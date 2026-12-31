import { SHEET_DETAILS } from '../../constants'
import type { ProductDetails } from '../../types'

export function toSheetDetails(product: ProductDetails) {
  const details = SHEET_DETAILS.map(({ key, label }) => ({
    label,
    value: product[key],
  }))

  return details.filter(({ value }) => value)
}
