import type {
  CatalogProductsQuery,
  ProductsInput,
} from '@/shared/graphql/generated'

export type CatalogFilter = Pick<
  ProductsInput,
  'genders' | 'hasDiscount' | 'isNew' | 'isHit'
>

export type CatalogPage = Pick<
  CatalogProductsQuery['products'],
  'total' | 'items'
>

export type CatalogContentProps = CatalogScreenProps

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
  pageSize: number
}

export interface CatalogParams {
  section?: string
}

export interface CatalogScreenProps {
  params?: Promise<CatalogParams>
  searchParams: Promise<CatalogSearchParams>
}

export interface CatalogResultsProps {
  address: CatalogAddress
  products: CatalogPage | undefined
}

export interface PastLastPageProps {
  address: CatalogAddress
}

export interface PageSizesProps {
  address: CatalogAddress
}

export interface PageSizeLinkProps {
  address: CatalogAddress
  size: number
}
