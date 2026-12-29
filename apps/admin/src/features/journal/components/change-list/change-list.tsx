import { toChangeLines } from '../../utils'
import type { ChangeListProps } from '../../types'
import styles from './change-list.module.css'

export function ChangeList({ changes }: ChangeListProps) {
  const lines = toChangeLines(changes)

  return (
    <ul className={styles.changes}>
      {lines.map(({ id, text }) => (
        <li key={id}>{text}</li>
      ))}
    </ul>
  )
}
