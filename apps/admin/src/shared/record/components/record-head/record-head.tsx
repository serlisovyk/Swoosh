import type { RecordHeadProps } from '../../types'
import styles from './record-head.module.css'

export function RecordHead({ ref, children }: RecordHeadProps) {
  return (
    <div ref={ref} tabIndex={-1} className={styles.head}>
      {children}
    </div>
  )
}
