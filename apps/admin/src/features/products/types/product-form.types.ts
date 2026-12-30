import type { ProductDetailsFragment } from '@/shared/graphql/generated'

export type ProductDetails = ProductDetailsFragment

export type ProductDetailsColor = ProductDetails['colors'][number]

export interface ColorValues {
  colorId: string
  name: string
  hex: string
  sizes: string
}

export interface ProductFormValues {
  name: string
  slug: string
  description: string
  categoryId: string
  gender: string
  price: string
  oldPrice: string
  isNew: boolean
  isHit: boolean
  colors: ColorValues[]
  material: string
  country: string
  releaseYear: string
}
