import { Link } from 'react-router'
import { ROUTES } from '@/shared/config'
import { JournalSection } from '@/shared/graphql/generated'
import { formatDateTime } from '@/shared/utils'
import { toSentAt } from '../../utils'
import { REQUEST_SUBJECTS } from '../../constants'
import type { JournalEntryProps } from '../../types'
import styles from './subject-cell.module.css'

export function SubjectCell({ entry }: JournalEntryProps) {
  const { section, action, subjectId, subjectName } = entry

  const request = REQUEST_SUBJECTS[action]

  if (request) {
    const { noun, toPath } = request
    const text = `${noun} of ${formatDateTime(toSentAt(subjectName))}`

    if (!toPath) return text

    return (
      <Link to={toPath(subjectId)} className={styles.link}>
        {text}
      </Link>
    )
  }

  if (section !== JournalSection.ORDERS) return subjectName

  return (
    <Link to={ROUTES.ORDER(subjectId)} className={styles.link}>
      Order {subjectName}
    </Link>
  )
}
