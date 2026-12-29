import { useRef } from 'react'
import { Button, LoadFailure, Table } from '@swoosh/ui'
import { useIsGuest } from '@/shared/session'
import {
  useCategoryDialog,
  useCategoryMove,
  useCategoryRemoval,
} from '../../hooks'
import { useCategoriesQuery } from '../../queries'
import { createCategoryColumns } from '../../utils'
import { CREATE_BUTTON_ID, GUEST_REASON_ID } from '../../constants'
import { CategoryFormDialog } from '../category-form-dialog'
import { CategoryRemoval } from '../category-removal'
import styles from './category-list.module.css'

export function CategoryList() {
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const { categories, isLoading, isEmpty, errorMessage, reload } =
    useCategoriesQuery()

  const { announcement, isMoving, move } = useCategoryMove(categories, reload)

  const form = useCategoryDialog()

  const removal = useCategoryRemoval(categories, reload)

  const columns = createCategoryColumns({
    categories,
    isGuest,
    isMoving,
    onMove: move,
    onEdit: form.show,
    onDelete: removal.ask,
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
      <Button
        id={CREATE_BUTTON_ID}
        icon="plus"
        className={styles.create}
        disabled={isGuest}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        onClick={() => form.show()}
      >
        New category
      </Button>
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
      <CategoryFormDialog
        category={form.category}
        isOpen={form.isOpen}
        reload={reload}
        onClose={form.close}
      />
      <CategoryRemoval removal={removal} />
    </div>
  )
}
