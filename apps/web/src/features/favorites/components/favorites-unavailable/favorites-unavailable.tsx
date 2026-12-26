import { Button } from '@swoosh/ui'
import type { FavoritesUnavailableProps } from '../../types'
import styles from './favorites-unavailable.module.css'

export function FavoritesUnavailable({
  message,
  onRetry,
}: FavoritesUnavailableProps) {
  return (
    <div className={styles.unavailable}>
      <p role="alert">{message}</p>
      <Button variant="outline" onClick={() => void onRetry()}>
        Try again
      </Button>
    </div>
  )
}
