import type { ProductCardFragment } from '@/shared/graphql/generated'

export type CardPhoto = ProductCardFragment['photos'][number]

export type PhotoCopy = Pick<CardPhoto['sizes'][number], 'url' | 'width'>

export interface ProductCardProps {
  product: ProductCardFragment
}

export interface ProductGridProps {
  products: ProductCardFragment[]
}

export interface ProductPhotoProps {
  photos: CardPhoto[]
}

export interface ProductColorsProps {
  colors: ProductCardFragment['colors']
}
