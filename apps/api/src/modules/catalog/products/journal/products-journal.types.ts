import type { ColorSizeRow, PhotoRow, ProductRow } from '../products.types'

export interface ProductSnapshot {
  row: ProductRow
  colors: ColorSizeRow[]
  photos: PhotoRow[]
}
