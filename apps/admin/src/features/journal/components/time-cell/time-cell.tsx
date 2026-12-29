import { formatDateTime } from '@/shared/utils'
import type { JournalEntryProps } from '../../types'
import styles from './time-cell.module.css'

export function TimeCell({ entry }: JournalEntryProps) {
  return <span className={styles.time}>{formatDateTime(entry.createdAt)}</span>
}
