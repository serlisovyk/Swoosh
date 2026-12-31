import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { DownloadButton } from '@/shared/csv'
import type { CsvSeparator } from '@/shared/graphql/generated'
import { LinkTabs, ListFooter, ListNotice, toStatusTabs } from '@/shared/list'
import { useIsGuest } from '@/shared/session'
import { useOrdersAddress, useOrdersPage } from '../../hooks'
import { useLoadOrdersCsv } from '../../queries'
import { toOrdersCsvInput } from '../../utils'
import {
  GUEST_ORDERS_CSV_REASON,
  ORDERS_PAGE_SIZE,
  STATUS_OPTIONS,
} from '../../constants'
import { ORDER_COLUMNS } from '../../constants/order-columns.constants'
import { OrderToolbar } from './order-toolbar'
import styles from './order-list.module.css'
import actions from '@/shared/list/styles/actions.module.css'

export function OrderList() {
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const {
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
  } = useOrdersAddress()

  const {
    rows,
    total,
    statusCounts,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  } = useOrdersPage(address, page, isGuest)

  const { loadOrdersCsv } = useLoadOrdersCsv()

  const tabs = toStatusTabs({
    options: STATUS_OPTIONS,
    statusCounts,
    chosen: address.status,
    getHref,
  })

  const hasNoOrders =
    isEmpty && !hasFilters && tabs.every((tab) => tab.count === 0)
  const hasNotice = Boolean(errorMessage) || isEmpty
  const downloadRefusal = isGuest ? GUEST_ORDERS_CSV_REASON : undefined

  function handleClear() {
    searchRef.current?.focus()
    clear()
  }

  function handleLoadCsv(separator: CsvSeparator) {
    return loadOrdersCsv(toOrdersCsvInput(address), separator)
  }

  async function handleRetry() {
    listRef.current?.focus()
    await retry()
  }

  return (
    <div className={styles.list}>
      <div className={actions.actions}>
        <DownloadButton
          name="orders"
          isEmpty={isEmpty}
          disabledReason={downloadRefusal}
          onLoad={handleLoadCsv}
        />
      </div>
      <LinkTabs aria-label="Status" tabs={tabs} />
      <OrderToolbar
        address={address}
        searchRef={searchRef}
        isGuest={isGuest}
        onChange={change}
        onSearch={search}
      />
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Orders"
          columns={ORDER_COLUMNS}
          rows={rows}
          sort={sort}
          onSortChange={changeSort}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={hasNoOrders}
                emptyMessage="No orders yet"
                noMatchMessage="No orders match"
                clearLabel="Clear search and filters"
                onRetry={handleRetry}
                onClear={hasFilters ? handleClear : undefined}
              />
            )
          }
        />
      </section>
      <ListFooter
        page={page}
        pageSize={ORDERS_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
