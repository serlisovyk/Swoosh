import { useRef } from 'react'
import { LoadFailure, Table } from '@swoosh/ui'
import { useIsGuest } from '@/shared/session'
import { useCategoryMove } from '../../hooks'
import { useCategoriesQuery } from '../../queries'
import { createCategoryColumns } from '../../utils'
import { GUEST_REASON_ID } from '../../constants'
import styles from './category-list.module.css'

export function CategoryList() {
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const { categories, isLoading, isEmpty, errorMessage, reload } =
    useCategoriesQuery()

  const { announcement, isMoving, move } = useCategoryMove(categories, reload)

  const columns = createCategoryColumns({
    categories,
    isGuest,
    isMoving,
    onMove: move,
  })

  const hasNotice = Boolean(errorMessage) || isEmpty

  async function handleRetry() {
    listRef.current?.focus()
    await reload()
  }

  return (
    <div className={styles.list}>
      <p>The site shows a change within a few minutes.</p>
      {isGuest && (
        <p id={GUEST_REASON_ID}>A guest can not change a category.</p>
      )}
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Categories"
          columns={columns}
          rows={categories}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <>
                {errorMessage && (
                  <LoadFailure message={errorMessage} onRetry={handleRetry} />
                )}
                {isEmpty && <p>No categories yet</p>}
              </>
            )
          }
        />
      </section>
      <p aria-live="polite" className={styles.announcement}>
        {announcement}
      </p>
    </div>
  )
}
