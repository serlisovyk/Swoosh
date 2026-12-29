import { LoadFailure } from '@swoosh/ui'
import { Page } from '@/shared/components'
import type { RecordPendingProps } from '../../types'
import { RecordSkeleton } from './record-skeleton'
import styles from './record-pending.module.css'

export function RecordPending({
  heading,
  errorMessage,
  onRetry,
}: RecordPendingProps) {
  return (
    <Page heading={heading} className={styles.heading}>
      {errorMessage ? (
        <LoadFailure message={errorMessage} onRetry={onRetry} />
      ) : (
        <RecordSkeleton />
      )}
    </Page>
  )
}
