import type { Category } from '@/modules/catalog/categories'
import type { PhotoOfProduct, RatingCountOfProduct } from '../products.types'
import type { CatalogColor, ProductFilters } from './catalog.models'

export type PriceRange = Pick<ProductFilters, 'minPrice' | 'maxPrice'>

export interface ColorOfCatalogProduct extends CatalogColor {
  productId: string
}

export interface CatalogProductParts {
  colors: ColorOfCatalogProduct[]
  photos: PhotoOfProduct[]
  idsInStock: string[]
  categories: Category[]
  ratingCounts: RatingCountOfProduct[]
}
