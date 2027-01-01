import { readLastPage, readSearch, useListAddress } from '@/shared/list'
import { useCustomersQuery } from '../queries'
import { CUSTOMERS_PAGE_SIZE } from '../constants'

export function useCustomersPage() {
  const { searchParams, page, getPageHref, change } = useListAddress()

  const search = readSearch(searchParams.get('search') ?? '')

  const { customersPage, isLoading, errorMessage, retry } = useCustomersQuery(
    search,
    page,
  )

  const rows = customersPage?.items ?? []
  const total = customersPage?.total ?? 0

  const isAnswered = !isLoading && customersPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, CUSTOMERS_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  function searchFor(text: string) {
    change({ search: text }, { isReplacing: true })
  }

  function clear() {
    change({ search: '' })
  }

  return {
    search,
    page,
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    getPageHref,
    searchFor,
    clear,
    retry,
  }
}
