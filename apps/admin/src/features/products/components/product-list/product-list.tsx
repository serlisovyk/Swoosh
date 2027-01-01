import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { DownloadButton } from '@/shared/csv'
import type { CsvSeparator } from '@/shared/graphql/generated'
import { LinkTabs, ListFooter, ListNotice } from '@/shared/list'
import {
  useOpenRows,
  useProductsAddress,
  useProductsPage,
  useSavingRows,
} from '../../hooks'
import { useLoadProductsCsv } from '../../queries'
import { toProductsCsvInput } from '../../utils'
import { createProductColumns } from '../../utils/product-columns'
import { PRODUCTS_PAGE_SIZE, STATE_OPTIONS } from '../../constants'
import type { ProductRow } from '../../types'
import { StockEditor } from '../stock-editor'
import { CreateButton } from './create-button'
import { ProductToolbar } from './product-toolbar'
import styles from './product-list.module.css'
import actions from '@/shared/list/styles/actions.module.css'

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

  const { loadProductsCsv } = useLoadProductsCsv()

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

  function handleLoadCsv(separator: CsvSeparator) {
    return loadProductsCsv(toProductsCsvInput(address), separator)
  }

  function renderStockDetails(product: ProductRow) {
    if (!openIds.has(product.id)) return

    return (
      <StockEditor
        product={product}
        isSaving={savingIds.has(product.id)}
        onSavingChange={markSaving}
      />
    )
  }

  async function handleRetry() {
    listRef.current?.focus()
    await retry()
  }

  return (
    <div className={styles.list}>
      <div className={actions.actions}>
        <CreateButton />
        <DownloadButton
          name="products"
          isEmpty={isEmpty}
          onLoad={handleLoadCsv}
        />
      </div>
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
          renderDetails={renderStockDetails}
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
