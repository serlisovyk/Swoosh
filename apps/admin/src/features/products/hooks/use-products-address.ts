import type { TableSort } from '@swoosh/ui'
import { findOption, useListAddress } from '@/shared/list'
import { readProductsAddress } from '../utils'
import { NO_PRODUCT_FILTERS, SORT_OPTIONS } from '../constants'

export function useProductsAddress() {
  const { searchParams, page, getHref, getPageHref, change } = useListAddress()

  const address = readProductsAddress(searchParams)

  const sort = findOption(SORT_OPTIONS, address.sort)?.tableSort
  const hasFilters = Boolean(
    address.state ||
    address.search ||
    address.category ||
    address.gender ||
    address.stock,
  )

  function search(text: string) {
    change({ search: text }, { isReplacing: true })
  }

  function changeSort({ columnId, direction }: TableSort) {
    const option = SORT_OPTIONS.find(
      ({ tableSort }) =>
        tableSort?.columnId === columnId && tableSort.direction === direction,
    )

    change({ sort: option?.value ?? '' })
  }

  function clear() {
    change(NO_PRODUCT_FILTERS)
  }

  return {
    address,
    page,
    listQuery: searchParams.toString(),
    sort,
    hasFilters,
    getHref,
    getPageHref,
    change,
    search,
    changeSort,
    clear,
  }
}
