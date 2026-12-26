import { visuallyHidden } from '@/shared/styles'
import type { BreakdownRowProps } from '../../../types'
import styles from './breakdown-row.module.css'

export function BreakdownRow({ stars, count, total }: BreakdownRowProps) {
  const share = (count / total) * 100

  return (
    <li className={styles.row}>
      <span>{stars === 1 ? '1 star' : `${stars} stars`}</span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.share} style={{ width: `${share}%` }} />
      </span>
      <span className={styles.count}>
        {count}
        <span className={visuallyHidden.hidden}>
          {count === 1 ? ' review' : ' reviews'}
        </span>
      </span>
    </li>
  )
}
