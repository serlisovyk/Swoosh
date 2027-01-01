import { useRef } from 'react'
import { Navigate, useLocation } from 'react-router'
import { LoadFailure, Table } from '@swoosh/ui'
import { ListFooter } from '@/shared/list'
import { KeptStateLink, RecordSection } from '@/shared/record'
import { useCustomerOrdersPage } from '../../../../hooks'
import { CUSTOMER_ORDERS_PAGE_SIZE } from '../../../../constants'
import { CUSTOMER_ORDER_COLUMNS } from '../../../../constants/customer-order-columns.constants'
import type { CustomerOrdersProps } from '../../../../types'
import styles from './customer-orders.module.css'

export function CustomerOrders({ customerId }: CustomerOrdersProps) {
  const resultsRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  const state: unknown = location.state

  const {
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
  } = useCustomerOrdersPage(customerId)

  const hasNotice = Boolean(errorMessage) || isEmpty

  async function handleRetry() {
    resultsRef.current?.focus()
    await retry()
  }

  return (
    <RecordSection title="Orders">
      <div ref={resultsRef} tabIndex={-1} className={styles.results}>
        <Table
          aria-label="Orders"
          columns={CUSTOMER_ORDER_COLUMNS}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <>
                {errorMessage && (
                  <LoadFailure message={errorMessage} onRetry={handleRetry} />
                )}
                {isEmpty && <p>No orders yet</p>}
              </>
            )
          }
        />
      </div>
      <div className={styles.footer}>
        <ListFooter
          page={page}
          pageSize={CUSTOMER_ORDERS_PAGE_SIZE}
          shownCount={isLoading ? 0 : rows.length}
          total={total}
          getPageHref={getPageHref}
          linkAs={KeptStateLink}
        />
      </div>
      {isPastLastPage && (
        <Navigate to={getPageHref(lastPage)} state={state} replace />
      )}
    </RecordSection>
  )
}
