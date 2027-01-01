import { readLastPage, useListAddress } from '@/shared/list'
import { useCustomerOrdersQuery } from '../queries'
import { CUSTOMER_ORDERS_PAGE_SIZE } from '../constants'

export function useCustomerOrdersPage(id: string) {
  const { page, getPageHref } = useListAddress()

  const { ordersPage, isLoading, errorMessage, retry } = useCustomerOrdersQuery(
    id,
    page,
  )

  const rows = ordersPage?.items ?? []
  const total = ordersPage?.total ?? 0

  const isAnswered = !isLoading && ordersPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, CUSTOMER_ORDERS_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    page,
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    getPageHref,
    retry,
  }
}
