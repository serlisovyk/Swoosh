import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { ALL_OPTION, ListFooter, ListNotice } from '@/shared/list'
import { useJournalAddress, useJournalPage } from '../../hooks'
import { useJournalAuthorsQuery } from '../../queries'
import { JOURNAL_PAGE_SIZE } from '../../constants'
import { JOURNAL_COLUMNS } from '../../constants/journal-columns.constants'
import { JournalToolbar } from './journal-toolbar'
import styles from './journal-list.module.css'

export function JournalList() {
  const listRef = useRef<HTMLElement>(null)

  const {
    address,
    page,
    input,
    sectionOptions,
    hasFilters,
    getPageHref,
    change,
    clear,
  } = useJournalAddress()

  const {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  } = useJournalPage(input, page)

  const { authors, retryAuthors } = useJournalAuthorsQuery()

  const people = authors.map(({ id, name }) => ({ value: id, label: name }))
  const authorOptions = [ALL_OPTION, ...people]
  const hasNotice = Boolean(errorMessage) || isEmpty

  function handleClear() {
    listRef.current?.focus()
    clear()
  }

  async function handleRetry() {
    listRef.current?.focus()
    await Promise.all([retry(), retryAuthors()])
  }

  return (
    <div className={styles.list}>
      <JournalToolbar
        address={address}
        sectionOptions={sectionOptions}
        authorOptions={authorOptions}
        onChange={change}
      />
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Journal"
          columns={JOURNAL_COLUMNS}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={!hasFilters}
                emptyMessage="No entries yet"
                noMatchMessage="No entries match"
                clearLabel="Clear filters"
                onRetry={handleRetry}
                onClear={hasFilters ? handleClear : undefined}
              />
            )
          }
        />
      </section>
      <ListFooter
        page={page}
        pageSize={JOURNAL_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
