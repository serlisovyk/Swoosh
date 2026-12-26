import { Button } from '@swoosh/ui'
import type { ReviewsFailedProps } from '../../../types'
import styles from './reviews-failed.module.css'

export function ReviewsFailed({ message, onRetry }: ReviewsFailedProps) {
  return (
    <div className={styles.failed}>
      <p className={styles.message} role="alert">
        {message}
      </p>
      <Button variant="outline" onClick={() => void onRetry()}>
        Try again
      </Button>
    </div>
  )
}
