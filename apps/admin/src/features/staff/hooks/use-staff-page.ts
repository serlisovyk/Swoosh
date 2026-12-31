import { readLastPage, useListAddress } from '@/shared/list'
import { useStaffAccountsQuery } from '../queries'
import { STAFF_PAGE_SIZE } from '../constants'

export function useStaffPage() {
  const { page, getPageHref } = useListAddress()

  const { accountsPage, isLoading, errorMessage, reload } =
    useStaffAccountsQuery(page)

  const rows = accountsPage?.items ?? []
  const total = accountsPage?.total ?? 0

  const isAnswered = !isLoading && accountsPage !== undefined

  const lastPage = readLastPage(total, STAFF_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    page,
    rows,
    total,
    isLoading,
    lastPage,
    isPastLastPage,
    errorMessage,
    getPageHref,
    reload,
  }
}
