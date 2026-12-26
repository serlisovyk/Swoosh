import { CENTS_IN_DOLLAR } from '@swoosh/shared'
import type { ProductFiltersQuery } from '@/shared/graphql/generated'
import type {
  CatalogAddress,
  CatalogCategory,
  CatalogFilterOptions,
} from '../../types'

function toPriceBounds(minPrice: number | null, maxPrice: number | null) {
  if (minPrice === null || maxPrice === null) return

  const min = Math.floor(minPrice / CENTS_IN_DOLLAR)
  const max = Math.ceil(maxPrice / CENTS_IN_DOLLAR)

  if (min === max) return

  return { min, max }
}

function addChosen(offered: string[], chosen: string[]) {
  return [...new Set([...offered, ...chosen])]
}

function addCategory(
  offered: CatalogCategory[],
  category: CatalogCategory | undefined,
) {
  if (!category) return offered

  const isOffered = offered.some(({ slug }) => slug === category.slug)

  if (isOffered) return offered

  return [...offered, category]
}

export function toFilterOptions(
  filters: ProductFiltersQuery['productFilters'],
  address: CatalogAddress,
  category: CatalogCategory | undefined,
): CatalogFilterOptions {
  const offeredSizes = filters.sizes.map(String)
  const sizes = addChosen(offeredSizes, address.sizes)

  return {
    categories: addCategory(filters.categories, category),
    sizes: sizes.toSorted((first, second) => Number(first) - Number(second)),
    colors: addChosen(filters.colors, address.colors),
    materials: addChosen(filters.materials, address.materials),
    price: toPriceBounds(filters.minPrice, filters.maxPrice),
  }
}
