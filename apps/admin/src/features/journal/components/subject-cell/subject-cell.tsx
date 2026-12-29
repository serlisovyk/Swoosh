import { Link } from 'react-router'
import { ROUTES } from '@/shared/config'
import { JournalSection } from '@/shared/graphql/generated'
import type { JournalEntryProps } from '../../types'
import styles from './subject-cell.module.css'

export function SubjectCell({ entry }: JournalEntryProps) {
  const { section, subjectId, subjectName } = entry

  if (section !== JournalSection.ORDERS) return subjectName

  return (
    <Link to={ROUTES.ORDER(subjectId)} className={styles.link}>
      Order {subjectName}
    </Link>
  )
}
