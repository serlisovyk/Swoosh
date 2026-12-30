import { NAME_MAX_LENGTH } from '@swoosh/shared'
import type { AdminProductsInput } from '@/shared/graphql/generated'
import { findOption, readChoice, readSearch } from '@/shared/list'
import {
  BEST_MATCH_LABEL,
  CATEGORY_ID_PATTERN,
  GENDER_OPTIONS,
  PRODUCTS_PAGE_SIZE,
  SORT_OPTIONS,
  STATE_OPTIONS,
  STOCK_OPTIONS,
} from '../../constants'
import type { ProductsAddress } from '../../types'

export function readProductsAddress(
  searchParams: URLSearchParams,
): ProductsAddress {
  const text = readSearch(searchParams.get('search') ?? '')
  const categoryId = searchParams.get('category') ?? ''

  const search = text.slice(0, NAME_MAX_LENGTH).trim()
  const isCategoryId = CATEGORY_ID_PATTERN.test(categoryId)

  return {
    state: readChoice(STATE_OPTIONS, searchParams.get('state')),
    search,
    category: isCategoryId ? categoryId : '',
    gender: readChoice(GENDER_OPTIONS, searchParams.get('gender')),
    stock: readChoice(STOCK_OPTIONS, searchParams.get('stock')),
    sort: readChoice(SORT_OPTIONS, searchParams.get('sort')),
  }
}

export function toProductsInput(
  address: ProductsAddress,
  page: number,
): AdminProductsInput {
  const { search, category } = address

  const { isWithdrawn, isDraft } =
    findOption(STATE_OPTIONS, address.state) ?? {}
  const gender = findOption(GENDER_OPTIONS, address.gender)?.gender
  const stock = findOption(STOCK_OPTIONS, address.stock)?.stock
  const sort = findOption(SORT_OPTIONS, address.sort)?.sort

  return {
    page,
    pageSize: PRODUCTS_PAGE_SIZE,
    ...(isWithdrawn !== undefined && { isWithdrawn }),
    ...(isDraft !== undefined && { isDraft }),
    ...(search && { search }),
    ...(category && { categoryId: category }),
    ...(gender && { gender }),
    ...(stock && { stock }),
    ...(sort && { sort }),
  }
}

export function toSortOptions(search: string) {
  if (!search) return SORT_OPTIONS

  return SORT_OPTIONS.map((option) =>
    option.value ? option : { ...option, label: BEST_MATCH_LABEL },
  )
}
