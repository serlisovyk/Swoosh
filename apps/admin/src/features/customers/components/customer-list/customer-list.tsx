import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { ListFooter, ListNotice, SearchField } from '@/shared/list'
import { useCustomersPage } from '../../hooks'
import { CUSTOMERS_PAGE_SIZE } from '../../constants'
import { CUSTOMER_COLUMNS } from '../../constants/customer-columns.constants'
import styles from './customer-list.module.css'
import toolbar from '@/shared/list/styles/toolbar.module.css'

export function CustomerList() {
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLElement>(null)

  const {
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
  } = useCustomersPage()

  const hasNotice = Boolean(errorMessage) || isEmpty

  function handleClear() {
    searchRef.current?.focus()
    clear()
  }

  async function handleRetry() {
    listRef.current?.focus()
    await retry()
  }

  return (
    <div className={styles.list}>
      <div className={toolbar.toolbar}>
        <SearchField
          ref={searchRef}
          label="Search"
          placeholder="Name or email"
          value={search}
          onSearch={searchFor}
          className={toolbar.search}
        />
      </div>
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Customers"
          columns={CUSTOMER_COLUMNS}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={isEmpty && !search}
                emptyMessage="No customers yet"
                noMatchMessage="Nothing found"
                clearLabel="Clear search"
                onRetry={handleRetry}
                onClear={search ? handleClear : undefined}
              />
            )
          }
        />
      </section>
      <ListFooter
        page={page}
        pageSize={CUSTOMERS_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
