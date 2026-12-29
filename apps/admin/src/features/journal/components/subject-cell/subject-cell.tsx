import { Link } from 'react-router'
import { toSubjectLink } from '../../utils'
import type { JournalEntryProps } from '../../types'
import styles from './subject-cell.module.css'

export function SubjectCell({ entry }: JournalEntryProps) {
  const { label, href } = toSubjectLink(entry)

  if (!href) return label

  return (
    <Link to={href} className={styles.link}>
      {label}
    </Link>
  )
}
