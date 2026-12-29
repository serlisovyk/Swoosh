import { useId } from 'react'
import { formatDateTime } from '@/shared/utils'
import { readLabel, toAuthorName } from '../../../utils'
import { ACTION_LABELS } from '../../../constants'
import type { JournalEntryProps } from '../../../types'
import { ChangeList } from '../../change-list'
import styles from './history-entry.module.css'

export function HistoryEntry({ entry }: JournalEntryProps) {
  const actionId = useId()

  const { action, createdAt, author, changes } = entry

  return (
    <li aria-labelledby={actionId} className={styles.entry}>
      <p id={actionId} className={styles.action}>
        {readLabel(ACTION_LABELS, action)}
      </p>
      <p className={styles.origin}>
        {formatDateTime(createdAt)} · {toAuthorName(author)}
      </p>
      <ChangeList changes={changes} />
    </li>
  )
}
