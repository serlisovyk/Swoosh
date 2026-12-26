import type { ReactNode } from 'react'
import type {
  CatalogProductsQuery,
  ProductSort,
  ProductsInput,
} from '@/shared/graphql/generated'

export type CatalogSort =
  | 'relevance'
  | 'newest'
  | 'oldest'
  | 'price-asc'
  | 'price-desc'
  | 'rating'

export type CatalogFilterValues = Pick<
  CatalogAddress,
  'category' | 'sizes' | 'colors' | 'materials' | 'minPrice' | 'maxPrice'
>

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

export type CatalogListName = 'sizes' | 'colors' | 'materials'

export type CatalogChanges = Partial<Omit<CatalogAddress, 'section' | 'page'>>

export interface SortOption {
  value: CatalogSort
  label: string
  productSort?: ProductSort
}

export interface CatalogAddress {
  section: CatalogSection
  search: string | undefined
  category: string | undefined
  sizes: string[]
  colors: string[]
  materials: string[]
  minPrice: number | undefined
  maxPrice: number | undefined
  sort: CatalogSort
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

export interface CatalogHeadingProps {
  address: CatalogAddress
  category: CatalogCategory | undefined
  total: number | undefined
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

export interface CatalogCategory {
  name: string
  slug: string
}

export interface PriceBounds {
  min: number
  max: number
}

export interface CatalogFilterOptions {
  categories: CatalogCategory[]
  sizes: string[]
  colors: string[]
  materials: string[]
  price: PriceBounds | undefined
}

export interface CheckboxGroup {
  list: CatalogListName
  title: string
  unit: string
  isGrid: boolean
}

export interface ChosenFilter {
  id: string
  label: string
  changes: CatalogChanges
}

export interface CatalogFiltersState {
  address: CatalogAddress
  isPending: boolean
  show: (address: CatalogAddress) => void
}

export interface CatalogFiltersProviderProps {
  address: CatalogAddress
  children: ReactNode
}

export interface CatalogUpdatingProps {
  children: ReactNode
}

export interface CategoryFilterProps {
  categories: CatalogCategory[]
}

export interface CheckboxFilterProps {
  group: CheckboxGroup
  options: string[]
}

export interface PriceFilterProps {
  price: PriceBounds
  className?: string | undefined
}

export interface FilterOptionsProps {
  options: CatalogFilterOptions
}

export interface FilterPanelProps extends FilterOptionsProps {
  total: number | undefined
}

export interface ResetFiltersProps {
  className?: string | undefined
}

export interface ChosenFiltersProps {
  categories: CatalogCategory[]
}

export interface NothingMatchesProps {
  address: CatalogAddress
}
