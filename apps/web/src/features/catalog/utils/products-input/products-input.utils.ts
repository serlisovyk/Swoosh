import { CENTS_IN_DOLLAR } from '@swoosh/shared'
import type { ProductsInput } from '@/shared/graphql/generated'
import { SORT_OPTIONS } from '../../constants'
import type { CatalogAddress } from '../../types'

function toCents(dollars: number | undefined) {
  if (dollars === undefined) return

  return dollars * CENTS_IN_DOLLAR
}

export function toProductsInput(
  address: CatalogAddress,
  categoryId: string | undefined,
): ProductsInput {
  const { section, search, sizes, colors, materials, sort, page, pageSize } =
    address

  const sortOption = SORT_OPTIONS.find((option) => option.value === sort)

  return {
    ...section.filter,
    search,
    categoryIds: categoryId ? [categoryId] : undefined,
    sizes: sizes.map(Number),
    colors,
    materials,
    minPrice: toCents(address.minPrice),
    maxPrice: toCents(address.maxPrice),
    sort: sortOption?.productSort,
    page,
    pageSize,
  }
}
