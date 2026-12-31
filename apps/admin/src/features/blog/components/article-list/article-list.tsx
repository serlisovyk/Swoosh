import { useRef } from 'react'
import { Navigate } from 'react-router'
import { Select, Table } from '@swoosh/ui'
import { ListFooter, ListNotice } from '@/shared/list'
import { useIsGuest } from '@/shared/session'
import { useArticleQuestion, useBlogAddress, useBlogPage } from '../../hooks'
import { createArticleColumns } from '../../utils/article-columns'
import {
  ARTICLES_PAGE_SIZE,
  GUEST_NOTE,
  GUEST_REASON_ID,
  RESULTS_ID,
  TOPIC_OPTIONS,
} from '../../constants'
import { ArticleQuestion } from '../article-question'
import { CreateButton } from '../create-button'
import styles from './article-list.module.css'
import actions from '@/shared/list/styles/actions.module.css'
import toolbarStyles from '@/shared/list/styles/toolbar.module.css'

export function ArticleList() {
  const listRef = useRef<HTMLElement>(null)
  const isGuest = useIsGuest()

  const { topic, page, getPageHref, changeTopic, clear } = useBlogAddress()

  const {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    reload,
  } = useBlogPage(topic, page)

  const question = useArticleQuestion(rows, reload)

  const columns = createArticleColumns({ isGuest, onAsk: question.ask })

  const hasFilter = Boolean(topic)
  const hasNotice = Boolean(errorMessage) || isEmpty

  function handleClear() {
    listRef.current?.focus()
    clear()
  }

  async function handleRetry() {
    listRef.current?.focus()
    await reload()
  }

  return (
    <div className={styles.list}>
      <p>The site shows a change within a few minutes.</p>
      {isGuest && <p id={GUEST_REASON_ID}>{GUEST_NOTE}</p>}
      <div className={actions.actions}>
        <CreateButton />
      </div>
      <div className={toolbarStyles.toolbar}>
        <Select
          label="Topic"
          options={TOPIC_OPTIONS}
          value={topic}
          onValueChange={changeTopic}
          className={toolbarStyles.filter}
        />
      </div>
      <section
        ref={listRef}
        id={RESULTS_ID}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label="Articles"
          columns={columns}
          rows={rows}
          isLoading={isLoading}
          notice={
            hasNotice && (
              <ListNotice
                errorMessage={errorMessage}
                hasNoItems={isEmpty && !hasFilter}
                emptyMessage="No articles yet"
                noMatchMessage="No articles match"
                clearLabel="Clear filter"
                onRetry={handleRetry}
                onClear={hasFilter ? handleClear : undefined}
              />
            )
          }
        />
      </section>
      <ListFooter
        page={page}
        pageSize={ARTICLES_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
      <ArticleQuestion question={question} />
      {isPastLastPage && <Navigate to={getPageHref(lastPage)} replace />}
    </div>
  )
}
