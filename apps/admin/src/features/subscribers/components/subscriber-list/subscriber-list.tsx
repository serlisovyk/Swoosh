import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { DownloadButton } from '@/shared/csv'
import { ListFooter, ListNotice, SearchField } from '@/shared/list'
import { useSubscriberRemoval, useSubscribersPage } from '../../hooks'
import { useLoadSubscribersCsv } from '../../queries'
import { createSubscriberColumns } from '../../utils'
import {
  RESULTS_ID,
  SEARCHED_CSV_NOTE,
  SUBSCRIBERS_PAGE_SIZE,
} from '../../constants'
import { SubscriberRemoval } from '../subscriber-removal'
import styles from './subscriber-list.module.css'
import actions from '@/shared/list/styles/actions.module.css'
import toolbar from '@/shared/list/styles/toolbar.module.css'

export function SubscriberList() {
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLElement>(null)

  const {
    search,
    page,
    rows,
    total,
    isLoading,
    isEmpty,
    hasNoSubscribers,
    lastPage,
    isPastLastPage,
    errorMessage,
    getPageHref,
    searchFor,
    clear,
    reload,
  } = useSubscribersPage()

  const removal = useSubscriberRemoval(rows, reload)

  const columns = createSubscriberColumns({ onDelete: removal.ask })

  const { loadSubscribersCsv } = useLoadSubscribersCsv()

  const hasNotice = Boolean(errorMessage) || isEmpty
  const isFileWiderThanList = Boolean(search) && !hasNoSubscribers

  function handleClear() {
    searchRef.current?.focus()
    clear()
  }

  async function handleRetry() {
    listRef.current?.focus()
    await reload()
  }

  return (
    <div className={styles.list}>
      <div className={toolbar.toolbar}>
        <SearchField
          ref={searchRef}
          label="Search"
          placeholder="Email"
          value={search}
          onSearch={searchFor}
          className={toolbar.search}
        />
        <div className={actions.actions}>
          {isFileWiderThanList && (
            <p className={actions.reason}>{SEARCHED_CSV_NOTE}</p>
          )}
          <DownloadButton
            name="subscribers"
            isEmpty={hasNoSubscribers}
            onLoad={loadSubscribersCsv}
          />
        </div>
      </div>
      <section
        ref={listRef}
        id={RESULTS_ID}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Subscribers"
          columns={columns}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={isEmpty && !search}
                emptyMessage="No subscribers yet"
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
        pageSize={SUBSCRIBERS_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      <SubscriberRemoval removal={removal} />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
