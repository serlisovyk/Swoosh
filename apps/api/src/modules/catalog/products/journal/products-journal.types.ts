import type { ProductInput } from '../products.input'
import type {
  ColorSizeRow,
  PhotoRow,
  ProductRow,
  ProductSizeRows,
} from '../products.types'

export type CreatedProduct = Omit<ProductInput, 'colors'>

export interface SizeStockChange extends ProductSizeRows {
  change: number
}

export interface ProductSnapshot {
  row: ProductRow
  colors: ColorSizeRow[]
  photos: PhotoRow[]
}
