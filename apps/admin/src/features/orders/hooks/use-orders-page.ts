import { readLastPage } from '@/shared/list'
import { useAdminOrdersQuery, useGuestOrdersQuery } from '../queries'
import { toGuestOrdersInput, toOrdersInput } from '../utils'
import { ORDERS_PAGE_SIZE } from '../constants'
import type { OrdersAddress } from '../types'

export function useOrdersPage(
  address: OrdersAddress,
  page: number,
  isGuest: boolean,
) {
  const staffOrders = useAdminOrdersQuery(
    toOrdersInput(address, page),
    !isGuest,
  )

  const guestOrders = useGuestOrdersQuery(
    toGuestOrdersInput(address, page),
    isGuest,
  )

  const { ordersPage, isLoading, errorMessage, retry } = isGuest
    ? guestOrders
    : staffOrders

  const rows = ordersPage?.items ?? []
  const total = ordersPage?.total ?? 0
  const statusCounts = ordersPage?.statusCounts

  const isAnswered = !isLoading && ordersPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, ORDERS_PAGE_SIZE)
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
