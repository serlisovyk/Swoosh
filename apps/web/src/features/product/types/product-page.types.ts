import type { ProductQuery } from '@/shared/graphql/generated'
import type { RoutePageProps } from '@/shared/types'

export type Product = NonNullable<ProductQuery['product']>

export interface ProductScreenProps {
  params: RoutePageProps<'PRODUCT'>['params']
}

export interface ProductGalleryProps {
  photos: Product['photos']
}

export interface ProductProps {
  product: Product
}

export interface CharacteristicProps {
  label: string
  value: string | number | null
}
