import type { CharacteristicProps } from '../../../types'
import styles from './characteristic.module.css'

export function Characteristic({ label, value }: CharacteristicProps) {
  if (!value) return

  return (
    <div className={styles.row}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{value}</dd>
    </div>
  )
}
