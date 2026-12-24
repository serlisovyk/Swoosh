import { Icon } from '@ui/components/icon'
import styles from './spinner.module.css'

export function Spinner() {
  return (
    <output className={styles.spinner}>
      <Icon name="loader" />
      <span className={styles.text}>Loading</span>
    </output>
  )
}
