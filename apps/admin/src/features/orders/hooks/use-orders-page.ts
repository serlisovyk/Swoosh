import { useAdminOrdersQuery } from '../queries'
import { toOrdersInput } from '../utils'
import { ORDERS_PAGE_SIZE } from '../constants'
import type { OrdersAddress } from '../types'

export function useOrdersPage(address: OrdersAddress, page: number) {
  const { ordersPage, isLoading, errorMessage, retry } = useAdminOrdersQuery(
    toOrdersInput(address, page),
  )

  const rows = ordersPage?.items ?? []
  const total = ordersPage?.total ?? 0
  const statusCounts = ordersPage?.statusCounts

  const isAnswered = !isLoading && ordersPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = Math.max(Math.ceil(total / ORDERS_PAGE_SIZE), 1)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    rows,
    total,
    statusCounts,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  }
}
