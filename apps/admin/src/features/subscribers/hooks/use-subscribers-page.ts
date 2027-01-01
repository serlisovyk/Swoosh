import { readLastPage, readSearch, useListAddress } from '@/shared/list'
import { useSubscribersQuery } from '../queries'
import { SUBSCRIBERS_PAGE_SIZE } from '../constants'

export function useSubscribersPage() {
  const { searchParams, page, getPageHref, change } = useListAddress()

  const search = readSearch(searchParams.get('search') ?? '')

  const { subscribersPage, wholeList, isLoading, errorMessage, reload } =
    useSubscribersQuery(search, page)

  const rows = subscribersPage?.items ?? []
  const total = subscribersPage?.total ?? 0

  const isAnswered = !isLoading && subscribersPage !== undefined
  const isEmpty = isAnswered && total === 0
  const hasNoSubscribers = wholeList?.total === 0

  const lastPage = readLastPage(total, SUBSCRIBERS_PAGE_SIZE)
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
    hasNoSubscribers,
    lastPage,
    isPastLastPage,
    errorMessage,
    getPageHref,
    searchFor,
    clear,
    reload,
  }
}
