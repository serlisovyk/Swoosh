import type { ProductDetails, ProductFormValues } from '../../types'
import { toFormValues } from '../product-values'

export function toCopyValues(source: ProductDetails): ProductFormValues {
  const values = toFormValues(source)

  const colors = values.colors.map((color) => ({ ...color, colorId: '' }))

  return { ...values, slug: '', colors }
}
