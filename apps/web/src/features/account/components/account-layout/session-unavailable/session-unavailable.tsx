import { Button } from '@swoosh/ui'
import type { SessionUnavailableProps } from '../../../types'
import styles from './session-unavailable.module.css'

export function SessionUnavailable({
  message,
  onRetry,
}: SessionUnavailableProps) {
  return (
    <div className={styles.message}>
      <p role="alert">{message}</p>
      <Button variant="outline" onClick={() => void onRetry()}>
        Try again
      </Button>
    </div>
  )
}
