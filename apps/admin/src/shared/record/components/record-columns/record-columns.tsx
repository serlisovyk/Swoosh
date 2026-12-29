import type { RecordColumnsProps } from '../../types'
import styles from './record-columns.module.css'

export function RecordColumns({ main, side }: RecordColumnsProps) {
  return (
    <div className={styles.columns}>
      <div className={styles.column}>{main}</div>
      <div className={styles.column}>{side}</div>
    </div>
  )
}
