import type { CatalogAddress } from '@/features/catalog/types'
import { ROUTES } from '@/shared/config'

export const ADDRESS: CatalogAddress = {
  section: { title: 'Catalog', path: ROUTES.CATALOG, filter: {} },
  search: undefined,
  category: undefined,
  sizes: [],
  colors: [],
  materials: [],
  minPrice: undefined,
  maxPrice: undefined,
  sort: 'newest',
  page: 1,
  pageSize: 18,
}
