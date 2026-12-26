import { Icon } from '@swoosh/ui'
import styles from './sent-title.module.css'

export function SentTitle() {
  return (
    <>
      <span className={styles.mark}>
        <Icon name="check" />
      </span>
      Review sent
    </>
  )
}
