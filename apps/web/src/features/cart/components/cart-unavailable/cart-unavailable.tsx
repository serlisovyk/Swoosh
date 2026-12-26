import { Button } from '@swoosh/ui'
import type { CartUnavailableProps } from '../../types'
import styles from './cart-unavailable.module.css'

export function CartUnavailable({ message, onRetry }: CartUnavailableProps) {
  return (
    <div className={styles.unavailable}>
      <p role="alert">{message}</p>
      <Button variant="outline" onClick={() => void onRetry()}>
        Try again
      </Button>
    </div>
  )
}
