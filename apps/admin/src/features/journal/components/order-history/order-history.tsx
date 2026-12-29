import { useRef } from 'react'
import { LoadFailure, Spinner } from '@swoosh/ui'
import { useJournalQuery } from '../../queries'
import { ORDER_HISTORY_SIZE } from '../../constants'
import type { OrderHistoryProps } from '../../types'
import { HistoryEntry } from './history-entry'
import styles from './order-history.module.css'

export function OrderHistory({ orderId }: OrderHistoryProps) {
  const historyRef = useRef<HTMLDivElement>(null)
  const { journalPage, errorMessage, retry } = useJournalQuery({
    subjectId: orderId,
    page: 1,
    pageSize: ORDER_HISTORY_SIZE,
  })

  const entries = journalPage?.items

  const isFirstLoad = !errorMessage && !entries
  const isEmpty = entries?.length === 0

  async function handleRetry() {
    historyRef.current?.focus()
    await retry()
  }

  return (
    <div ref={historyRef} tabIndex={-1} className={styles.history}>
      {errorMessage && (
        <LoadFailure message={errorMessage} onRetry={handleRetry} />
      )}
      {isFirstLoad && <Spinner />}
      {isEmpty && <p>No entries yet</p>}
      {entries && !isEmpty && (
        <ol className={styles.entries}>
          {entries.map((entry) => (
            <HistoryEntry key={entry.id} entry={entry} />
          ))}
        </ol>
      )}
    </div>
  )
}
