import type { TableSort } from '@swoosh/ui'
import { useListAddress } from '@/shared/list'
import { findOption, readOrdersAddress } from '../utils'
import { SORT_OPTIONS } from '../constants'

export function useOrdersAddress() {
  const { searchParams, page, getHref, getPageHref, change } = useListAddress()

  const address = readOrdersAddress(searchParams)

  const sort = findOption(SORT_OPTIONS, address.sort)
  const hasFilters = Boolean(
    address.search || address.payment || address.delivery,
  )

  function search(text: string) {
    change({ search: text }, { isReplacing: true })
  }

  function changeSort({ columnId, direction }: TableSort) {
    const option = SORT_OPTIONS.find(
      (offered) =>
        offered.columnId === columnId && offered.direction === direction,
    )

    change({ sort: option?.value ?? '' })
  }

  function clear() {
    change({ search: '', payment: '', delivery: '' })
  }

  return {
    address,
    page,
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
