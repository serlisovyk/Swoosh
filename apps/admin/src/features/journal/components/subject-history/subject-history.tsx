import { useRef } from 'react'
import { LoadFailure, Spinner } from '@swoosh/ui'
import { useJournalQuery } from '../../queries'
import { HISTORY_SIZE } from '../../constants'
import type { SubjectHistoryProps } from '../../types'
import { HistoryEntry } from './history-entry'
import styles from './subject-history.module.css'

export function SubjectHistory({ subjectId }: SubjectHistoryProps) {
  const historyRef = useRef<HTMLDivElement>(null)

  const { journalPage, errorMessage, retry } = useJournalQuery({
    subjectId,
    page: 1,
    pageSize: HISTORY_SIZE,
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
