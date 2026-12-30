import type { Category } from '@/modules/catalog/categories'
import type {
  productColors,
  productPhotos,
  products,
  productSizes,
} from './products.tables'
import type { AdminProductsInput } from './products-list.input'
import type { ColorInput } from './products.input'
import type {
  ProductColor,
  ProductPhoto,
  ProductSize,
  RatingCount,
} from './products.models'

export type ProductSlugRow = Pick<ProductRow, 'id' | 'slug'>

export type ProductListQuery = Omit<AdminProductsInput, 'page' | 'pageSize'>

export type NewProductRow = typeof products.$inferInsert

export type ProductRow = typeof products.$inferSelect

export type ProductName = Pick<ProductRow, 'id' | 'name' | 'slug'>

export type NewPhotoRow = typeof productPhotos.$inferInsert

export type PhotoRow = typeof productPhotos.$inferSelect

export type SizeRow = typeof productSizes.$inferSelect

export interface ReturnedStock {
  sizeId: string | null
  quantity: number
}

export interface ColorToSave extends ColorInput {
  id: string
}

export interface RatingCountOfProduct extends RatingCount {
  productId: string
}

export interface ColorSizeRow {
  color: typeof productColors.$inferSelect
  size: SizeRow
}

export interface ProductSizeRows extends ColorSizeRow {
  product: ProductRow
}

export interface SizeWithProduct
  extends
    ProductSize,
    Pick<ProductRow, 'name' | 'slug' | 'price' | 'oldPrice' | 'isWithdrawn'> {
  color: string
  photo: ProductPhoto | null
}

export interface LockedSizes {
  sizes: SizeWithProduct[]
  productIdBySizeId: Map<string, string>
}

export interface TakenStock {
  sizeId: string
  quantity: number
}

export interface ColorOfProduct extends ProductColor {
  productId: string
}

export interface PhotoOfProduct extends ProductPhoto {
  productId: string
}

export interface ProductsCsvData {
  products: ProductRow[]
  colorSizes: ColorSizeRow[]
  categories: Category[]
}
