import type { ProductsInput } from '@/shared/graphql/generated'

export type CatalogFilter = Pick<
  ProductsInput,
  'genders' | 'hasDiscount' | 'isNew' | 'isHit'
>

export type CatalogSearchParams = Record<string, string | string[] | undefined>

export interface CatalogSection {
  title: string
  path: string
  filter: CatalogFilter
}

export interface CatalogAddress {
  section: CatalogSection
  category: string | undefined
  page: number
  size: number
}
