export { ProductsModule } from './products.module'
export { ProductsService } from './products.service'
export {
  CatalogService,
  CatalogPage,
  CatalogPhoto,
  CatalogProduct,
} from './catalog'
export { SIZE_NOT_FOUND_MESSAGE } from './products.constants'
export { Product, ProductSize } from './products.types'
export type { SizeWithProduct, ProductGender } from './products.types'
export {
  toChangedSizes,
  toDiscountPercent,
  toProductRating,
  toReturnedSizes,
} from './products.utils'
export { ProductInput } from './products.input'
