import type { ProductFiltersQuery } from '@/shared/graphql/generated'
import { BOOTS, SNEAKERS } from './categories.constants'

export const PRODUCT_FILTERS: ProductFiltersQuery['productFilters'] = {
  __typename: 'ProductFilters',
  categories: [SNEAKERS, BOOTS],
  colors: ['Black', 'White'],
  materials: ['Knit', 'Leather'],
  maxPrice: 21950,
  minPrice: 3900,
  sizes: [42, 42.5, 43],
}
