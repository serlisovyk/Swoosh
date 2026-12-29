import type {
  ColorSizeRow,
  PhotoRow,
  ProductRow,
  ProductSizeRows,
} from '../products.types'

export interface SizeStockChange extends ProductSizeRows {
  change: number
}

export interface ProductSnapshot {
  row: ProductRow
  colors: ColorSizeRow[]
  photos: PhotoRow[]
}
