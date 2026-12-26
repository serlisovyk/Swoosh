import type { ProductsInput } from '@/shared/graphql/generated'

export type CollectionFilter = Pick<
  ProductsInput,
  'isNew' | 'isHit' | 'hasDiscount'
>

export interface Collection {
  heading: string
  filter: CollectionFilter
  viewAllHref: string
  isWide?: boolean
}

export interface ProductCollectionProps {
  collection: Collection
}
