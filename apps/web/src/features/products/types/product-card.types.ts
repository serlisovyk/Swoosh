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

export interface ProductPhotoProps {
  photos: CardPhoto[]
  isEager?: boolean
}

export interface ProductColorsProps {
  colors: ProductCardFragment['colors']
}
