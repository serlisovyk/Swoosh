import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Button, LoadFailure, Table } from '@swoosh/ui'
import { ListFooter, useListAddress } from '@/shared/list'
import { useIsGuest } from '@/shared/session'
import {
  usePromoCodeDialog,
  usePromoCodesPage,
  usePromoCodeSwitch,
} from '../../hooks'
import { createPromoCodeColumns } from '../../utils'
import {
  GUEST_REASON_ID,
  PROMO_CODES_PAGE_SIZE,
  RESULTS_ID,
} from '../../constants'
import { PromoCodeFormDialog } from '../promo-code-form-dialog'
import styles from './promo-code-list.module.css'

export function PromoCodeList() {
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const { page, getPageHref, change } = useListAddress()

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

  const form = usePromoCodeDialog()

  const { toggle } = usePromoCodeSwitch(reload)

  const columns = createPromoCodeColumns({
    isGuest,
    onEdit: form.show,
    onToggle: toggle,
  })

  const hasNotice = Boolean(errorMessage) || isEmpty

  async function handleRetry() {
    listRef.current?.focus()
    await reload()
  }

  async function handleCreated() {
    if (page > 1) {
      change({})

      return
    }

    await reload()
  }

  return (
    <div className={styles.list}>
      {isGuest && (
        <p id={GUEST_REASON_ID}>A guest can not change a promo code.</p>
      )}
      <Button
        icon="plus"
        className={styles.create}
        disabled={isGuest}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        onClick={() => form.show()}
      >
        New promo code
      </Button>
      <section
        ref={listRef}
        id={RESULTS_ID}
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
      <PromoCodeFormDialog
        promoCode={form.promoCode}
        isOpen={form.isOpen}
        reload={reload}
        onCreated={handleCreated}
        onClose={form.close}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
