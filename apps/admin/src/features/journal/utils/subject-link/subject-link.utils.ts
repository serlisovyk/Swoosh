import { ROUTES } from '@/shared/config'
import { JournalAction, JournalSection } from '@/shared/graphql/generated'
import { formatDateTime } from '@/shared/utils'
import { LIST_SUBJECT_PATHS, REQUEST_SUBJECTS } from '../../constants'
import type { JournalRow, SubjectLink } from '../../types'
import { toSentAt } from '../sent-at'

export function toSubjectLink({
  section,
  action,
  subjectId,
  subjectName,
  changes,
}: JournalRow): SubjectLink {
  const request = REQUEST_SUBJECTS[action]

  if (request) {
    const { noun, toPath } = request
    const sentAt = formatDateTime(toSentAt(subjectName))

    return { label: `${noun} of ${sentAt}`, href: toPath?.(subjectId) }
  }

  if (section === JournalSection.ORDERS) {
    return { label: `Order ${subjectName}`, href: ROUTES.ORDER(subjectId) }
  }

  if (section === JournalSection.REVIEWS) {
    const status = changes[0]?.after?.toLowerCase()

    return {
      label: `Review of ${subjectName}`,
      href: `${ROUTES.REVIEWS}?status=${status}`,
    }
  }

  if (section === JournalSection.PRODUCTS) {
    return { label: subjectName, href: ROUTES.PRODUCT(subjectId) }
  }

  const isArticle = section === JournalSection.ARTICLES

  if (isArticle && action !== JournalAction.ARTICLE_DELETED) {
    return { label: subjectName, href: ROUTES.ARTICLE(subjectId) }
  }

  return { label: subjectName, href: LIST_SUBJECT_PATHS[action] }
}
