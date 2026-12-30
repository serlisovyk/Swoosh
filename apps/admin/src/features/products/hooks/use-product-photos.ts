import { usePhotoPolling, usePhotos } from '@/shared/photos'
import { useLoadProduct } from '../queries'
import { PRODUCT_PHOTO_SUBJECT } from '../constants'
import type { ProductDetails } from '../types'

export function useProductPhotos(
  base: ProductDetails,
  product: ProductDetails,
) {
  const { loadProduct } = useLoadProduct()

  usePhotoPolling(product.photos, () => loadProduct(base.id))

  return usePhotos(base.photos, product.photos, PRODUCT_PHOTO_SUBJECT)
}
