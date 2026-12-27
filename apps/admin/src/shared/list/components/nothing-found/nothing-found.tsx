import { Button } from '@swoosh/ui'
import type { NothingFoundProps } from '../../types'
import styles from './nothing-found.module.css'

export function NothingFound({
  message,
  clearLabel,
  onClear,
}: NothingFoundProps) {
  return (
    <div className={styles.nothing}>
      <p className={styles.message}>{message}</p>
      {onClear && (
        <Button variant="outline" onClick={onClear}>
          {clearLabel}
        </Button>
      )}
    </div>
  )
}
