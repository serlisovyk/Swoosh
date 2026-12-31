import { useRef } from 'react'
import { Navigate } from 'react-router'
import { LoadFailure, Table } from '@swoosh/ui'
import { ListFooter, useListAddress } from '@/shared/list'
import { useIsGuest } from '@/shared/session'
import { usePromoCodesPage } from '../../hooks'
import { createPromoCodeColumns } from '../../utils'
import { PROMO_CODES_PAGE_SIZE } from '../../constants'
import styles from './promo-code-list.module.css'

export function PromoCodeList() {
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const { page, getPageHref } = useListAddress()

  const {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    reload,
  } = usePromoCodesPage(page, isGuest)

  const columns = createPromoCodeColumns()

  const hasNotice = Boolean(errorMessage) || isEmpty

  async function handleRetry() {
    listRef.current?.focus()
    await reload()
  }

  return (
    <div className={styles.list}>
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Promo codes"
          columns={columns}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <>
                {errorMessage && (
                  <LoadFailure message={errorMessage} onRetry={handleRetry} />
                )}
                {isEmpty && <p>No promo codes yet</p>}
              </>
            )
          }
        />
      </section>
      <ListFooter
        page={page}
        pageSize={PROMO_CODES_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
