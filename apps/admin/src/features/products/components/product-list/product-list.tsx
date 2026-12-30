import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { LinkTabs, ListFooter, ListNotice } from '@/shared/list'
import {
  useOpenRows,
  useProductsAddress,
  useProductsPage,
  useSavingRows,
} from '../../hooks'
import { createProductColumns } from '../../utils/product-columns'
import { PRODUCTS_PAGE_SIZE, STATE_OPTIONS } from '../../constants'
import { StockEditor } from '../stock-editor'
import { CreateButton } from './create-button'
import { ProductToolbar } from './product-toolbar'
import styles from './product-list.module.css'

export function ProductList() {
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLElement>(null)

  const {
    address,
    page,
    listQuery,
    sort,
    hasFilters,
    getHref,
    getPageHref,
    change,
    search,
    changeSort,
    clear,
  } = useProductsAddress()

  const {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  } = useProductsPage(address, page)

  const { openIds, toggle } = useOpenRows(listQuery)
  const { savingIds, markSaving } = useSavingRows()

  const columns = createProductColumns({ openIds, onToggle: toggle })

  const tabs = STATE_OPTIONS.map(({ value, label }) => ({
    label,
    href: getHref({ state: value }),
    isCurrent: value === address.state,
    count: undefined,
  }))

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
      <CreateButton />
      <LinkTabs aria-label="State" tabs={tabs} />
      <ProductToolbar
        address={address}
        searchRef={searchRef}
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
          aria-label="Products"
          columns={columns}
          rows={rows}
          renderDetails={(product) =>
            openIds.has(product.id) && (
              <StockEditor
                product={product}
                isSaving={savingIds.has(product.id)}
                onSavingChange={markSaving}
              />
            )
          }
          sort={sort}
          onSortChange={changeSort}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={isEmpty && !hasFilters}
                emptyMessage="No products yet"
                noMatchMessage="No products match"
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
        pageSize={PRODUCTS_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
