'use client'

import Link from 'next/link'
import { redirect, useSearchParams } from 'next/navigation'
import { PAGE_NUMBER_MAX, readPageNumber } from '@swoosh/shared'
import { Pagination } from '@swoosh/ui'
import { LoadFailure } from '@/shared/components'
import { useMyOrdersQuery } from '../../queries'
import { getOrdersHref } from '../../utils'
import { ORDERS_PAGE_SIZE } from '../../constants'
import { OrderSkeleton } from '../order-skeleton'
import { EmptyOrderHistory } from './empty-order-history'
import { OrderHistoryList } from './order-history-list'

export function OrderHistoryContent() {
  const searchParams = useSearchParams()

  const page = readPageNumber(searchParams.get('page'), PAGE_NUMBER_MAX)

  const { ordersPage, isLoading, errorMessage, retry } = useMyOrdersQuery(page)

  if (errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (!ordersPage) return <OrderSkeleton />

  if (ordersPage.total === 0) return <EmptyOrderHistory />

  const totalPages = Math.ceil(ordersPage.total / ORDERS_PAGE_SIZE)

  if (!isLoading && page > totalPages) redirect(getOrdersHref(totalPages))

  return (
    <>
      <OrderHistoryList orders={ordersPage.items} />
      <Pagination
        as={Link}
        currentPage={page}
        totalPages={totalPages}
        getHref={getOrdersHref}
      />
    </>
  )
}
