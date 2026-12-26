import type { ProductCardFragment } from '@/shared/graphql/generated'

export type CardPhoto = ProductCardFragment['photos'][number]

export type PhotoCopy = Pick<CardPhoto['sizes'][number], 'url' | 'width'>

export interface ProductCardProps {
  product: ProductCardFragment
  isPhotoEager?: boolean
}

export interface ProductGridProps {
  products: ProductCardFragment[]
  isFirstRowEager?: boolean
}

export interface ProductSliderProps {
  heading: string
  products: ProductCardFragment[]
  viewAllHref: string
}

export interface ShownPhoto {
  alt: string
  sizes: PhotoCopy[]
}

export interface ProductPhotoProps {
  photos: ShownPhoto[]
  sizes?: string
  isEager?: boolean
}

export interface ProductBadgesProps {
  product: Pick<
    ProductCardFragment,
    'isInStock' | 'isNew' | 'isHit' | 'discountPercent'
  >
}

export interface ProductPriceProps {
  product: Pick<ProductCardFragment, 'price' | 'oldPrice'>
}

export interface ProductColorsProps {
  colors: Pick<ProductCardFragment['colors'][number], 'name' | 'hex'>[]
}
