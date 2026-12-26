import type { ProductQuery } from '@/shared/graphql/generated'

export type Product = NonNullable<ProductQuery['product']>

export interface ProductGalleryProps {
  photos: Product['photos']
}
