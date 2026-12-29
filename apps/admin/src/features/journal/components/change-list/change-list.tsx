import { toChangeLines } from '../../utils'
import type { ChangeListProps } from '../../types'
import styles from './change-list.module.css'

export function ChangeList({ changes }: ChangeListProps) {
  const lines = toChangeLines(changes)

  if (lines.length === 0) return 'None'

  return (
    <ul className={styles.changes}>
      {lines.map(({ id, text }) => (
        <li key={id}>{text}</li>
      ))}
    </ul>
  )
}
