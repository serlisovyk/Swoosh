import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Table } from '@swoosh/ui'
import { RequestStatus } from '@/shared/graphql/generated'
import {
  LinkTabs,
  ListFooter,
  ListNotice,
  SearchField,
  toStatusTabs,
} from '@/shared/list'
import { useIsGuest } from '@/shared/session'
import { useLeadsAddress, useLeadsPage } from '../../hooks'
import { LEAD_KINDS, LEADS_PAGE_SIZE, STATUS_OPTIONS } from '../../constants'
import { LEAD_COLUMNS } from '../../constants/lead-columns.constants'
import type { LeadListProps } from '../../types'
import { LeadKindTabs } from './lead-kind-tabs'
import styles from './lead-list.module.css'

export function LeadList({ kind }: LeadListProps) {
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const { address, page, getHref, getPageHref, search, clear } =
    useLeadsAddress()

  const {
    rows,
    total,
    statusCounts,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  } = useLeadsPage(kind, address, page, isGuest)

  const { tabLabel, searchPlaceholder, emptyMessage, noMatchMessage } =
    LEAD_KINDS[kind]

  const tabs = toStatusTabs({
    options: STATUS_OPTIONS,
    statusCounts,
    chosen: address.status,
    getHref,
    leftOutOfAll: RequestStatus.SPAM,
  })

  const hasSearch = !isGuest && Boolean(address.search)
  const hasNoLeads =
    isEmpty && !hasSearch && tabs.every((tab) => tab.count === 0)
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
      <LeadKindTabs kind={kind} />
      <LinkTabs aria-label="Status" tabs={tabs} />
      {!isGuest && (
        <SearchField
          ref={searchRef}
          label="Search"
          placeholder={searchPlaceholder}
          value={address.search}
          onSearch={search}
          className={styles.search}
        />
      )}
      <section
        ref={listRef}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label={tabLabel}
          columns={LEAD_COLUMNS}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={hasNoLeads}
                emptyMessage={emptyMessage}
                noMatchMessage={noMatchMessage}
                clearLabel="Clear search"
                onRetry={handleRetry}
                onClear={hasSearch ? handleClear : undefined}
              />
            )
          }
        />
      </section>
      <ListFooter
        page={page}
        pageSize={LEADS_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
