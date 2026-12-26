import type { ProductCardFragment } from '@/shared/graphql/generated'

export type CardPhoto = ProductCardFragment['photos'][number]

export type PhotoCopy = Pick<CardPhoto['sizes'][number], 'url' | 'width'>

export interface ProductPhotoProps {
  photos: CardPhoto[]
}
