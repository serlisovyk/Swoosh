import type { PropsWithChildren } from 'react'
import type { SCHEMA_CONTEXT } from '@/shared/constants'
import type { ProductQuery } from '@/shared/graphql/generated'
import type { RoutePageProps } from '@/shared/types'

export type Product = NonNullable<ProductQuery['product']>

export type ProductColor = Product['colors'][number]

export type ProductSize = ProductColor['sizes'][number]

export interface ProductScreenProps {
  params: RoutePageProps<'PRODUCT'>['params']
}

export interface ProductGalleryProps {
  photos: Product['photos']
}

export interface ProductProps {
  product: Product
}

export interface ProductChoiceProps extends PropsWithChildren {
  colors: Product['colors']
}

export interface ColorChoiceProps {
  colors: Product['colors']
  chosenColor: ProductColor | undefined
  onChoose: (color: ProductColor) => void
}

export interface ColorOptionProps {
  color: ProductColor
  groupName: string
  isChosen: boolean
  onChoose: (color: ProductColor) => void
}

export interface SizeChoiceProps {
  sizes: ProductColor['sizes']
  chosenSize: ProductSize | undefined
  isSizeMissing: boolean
  onChoose: (size: ProductSize) => void
}

export interface SizeOptionProps {
  size: ProductSize
  groupName: string
  isChosen: boolean
  onChoose: (size: ProductSize) => void
}

export interface SizeTableRow {
  footLength: number
  eu: number
  us: string
}

export interface CharacteristicProps {
  label: string
  value: string | number | null
}

export interface ProductData {
  '@context': typeof SCHEMA_CONTEXT
  '@type': 'Product'
  name: string
  description: string
  image: string[]
  offers: OfferData
  aggregateRating?: AggregateRatingData
}

export interface OfferData {
  '@type': 'Offer'
  url: string
  price: string
  priceCurrency: 'USD'
  availability: string
}

export interface AggregateRatingData {
  '@type': 'AggregateRating'
  ratingValue: number | null
  reviewCount: number
}
