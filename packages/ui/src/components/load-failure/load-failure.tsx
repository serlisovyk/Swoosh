import { Button } from '@ui/components/button'
import type { LoadFailureProps } from '@ui/types'
import styles from './load-failure.module.css'

export function LoadFailure({ message, onRetry }: LoadFailureProps) {
  return (
    <div className={styles.message}>
      <p role="alert">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={() => void onRetry()}>
          Try again
        </Button>
      )}
    </div>
  )
}
