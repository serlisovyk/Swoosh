import { ROUTES } from '@/shared/config'
import { ProductGender, ProductSort } from '@/shared/graphql/generated'
import type {
  CatalogFilterValues,
  CatalogPage,
  CatalogSection,
  CatalogSort,
  CheckboxGroup,
  SortOption,
} from '../types'

export const SEARCH_PAGE_NAME = 'Catalog search'

export const PAGE_NUMBER_PATTERN = /^[1-9]\d*$/

export const SIZE_FILTER_PATTERN = /^[1-9]\d(\.[1-9])?$/

export const PRICE_FILTER_PATTERN = /^(0|[1-9]\d*)$/

export const DEFAULT_PAGE_SIZE = 18

export const FILTER_VALUES_MAX = 50

export const DEFAULT_SORT: CatalogSort = 'newest'

export const SEARCH_SORT: CatalogSort = 'relevance'

export const MAX_PAGE = 10_000

export const PAGE_SIZES = [9, 12, DEFAULT_PAGE_SIZE, 24]

export const EMPTY_CATALOG_PAGE: CatalogPage = { total: 0, items: [] }

export const NO_FILTERS: CatalogFilterValues = {
  category: undefined,
  sizes: [],
  colors: [],
  materials: [],
  minPrice: undefined,
  maxPrice: undefined,
}

export const SORT_OPTIONS: SortOption[] = [
  {
    value: DEFAULT_SORT,
    label: 'Newest first',
    productSort: ProductSort.NEWEST,
  },
  { value: 'oldest', label: 'Oldest first', productSort: ProductSort.OLDEST },
  {
    value: 'price-asc',
    label: 'Price: low to high',
    productSort: ProductSort.PRICE_ASC,
  },
  {
    value: 'price-desc',
    label: 'Price: high to low',
    productSort: ProductSort.PRICE_DESC,
  },
  { value: 'rating', label: 'Top rated', productSort: ProductSort.RATING_DESC },
]

export const SEARCH_SORT_OPTIONS: SortOption[] = [
  { value: SEARCH_SORT, label: 'Most relevant' },
  ...SORT_OPTIONS,
]

export const ALL_CATEGORIES_OPTION = { value: '', label: 'All categories' }

export const SIZE_GROUP: CheckboxGroup = {
  list: 'sizes',
  title: 'Size',
  unit: ' (EU)',
  isGrid: true,
}

export const COLOR_GROUP: CheckboxGroup = {
  list: 'colors',
  title: 'Color',
  unit: '',
  isGrid: false,
}

export const MATERIAL_GROUP: CheckboxGroup = {
  list: 'materials',
  title: 'Material',
  unit: '',
  isGrid: false,
}

export const CHECKBOX_GROUPS = [SIZE_GROUP, COLOR_GROUP, MATERIAL_GROUP]

export const CATALOG_SECTIONS: CatalogSection[] = [
  { title: 'Catalog', path: ROUTES.CATALOG, filter: {} },
  {
    title: "Men's",
    path: ROUTES.MEN,
    filter: { genders: [ProductGender.MEN] },
  },
  {
    title: "Women's",
    path: ROUTES.WOMEN,
    filter: { genders: [ProductGender.WOMEN] },
  },
  {
    title: "Kids'",
    path: ROUTES.KIDS,
    filter: { genders: [ProductGender.KIDS] },
  },
  { title: 'Sale', path: ROUTES.SALE, filter: { hasDiscount: true } },
  { title: 'New', path: ROUTES.NEW, filter: { isNew: true } },
  { title: 'Hits', path: ROUTES.HITS, filter: { isHit: true } },
]
