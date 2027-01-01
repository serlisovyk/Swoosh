import { useRef } from 'react'
import { LoadFailure, Table } from '@swoosh/ui'
import { usePageTitlesQuery } from '../../queries'
import { PAGE_TITLES_NOTE } from '../../constants'
import { PAGE_TITLE_COLUMNS } from '../../constants/page-title-columns.constants'
import styles from './page-title-list.module.css'

export function PageTitleList() {
  const listRef = useRef<HTMLElement>(null)

  const {
    pageTitles = [],
    isLoading,
    errorMessage,
    reload,
  } = usePageTitlesQuery()

  const rows = pageTitles.map((pageTitle) => ({
    ...pageTitle,
    id: pageTitle.page,
  }))

  async function handleRetry() {
    listRef.current?.focus()
    await reload()
  }

  return (
    <div className={styles.list}>
      <p>{PAGE_TITLES_NOTE}</p>
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Page titles"
          columns={PAGE_TITLE_COLUMNS}
          rows={rows}
          isLoading={isLoading}
          notice={
            errorMessage && (
              <LoadFailure message={errorMessage} onRetry={handleRetry} />
            )
          }
        />
      </section>
    </div>
  )
}
