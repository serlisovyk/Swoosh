import { LoadFailure } from '@swoosh/ui'
import type { ListNoticeProps } from '../../types'
import { NothingFound } from '../nothing-found'
import styles from './list-notice.module.css'

export function ListNotice({
  errorMessage,
  hasNoItems,
  emptyMessage,
  noMatchMessage,
  clearLabel,
  onRetry,
  onClear,
}: ListNoticeProps) {
  if (errorMessage) {
    return (
      <div className={styles.failure}>
        <LoadFailure message={errorMessage} onRetry={onRetry} />
      </div>
    )
  }

  if (hasNoItems) return <p>{emptyMessage}</p>

  return (
    <NothingFound
      message={noMatchMessage}
      clearLabel={clearLabel}
      onClear={onClear}
    />
  )
}
