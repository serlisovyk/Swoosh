import type { LinkTab, ListChanges } from '@/shared/list'
import { REVIEW_TABS } from '../../constants'
import type { ReviewTab } from '../../types'

export function toReviewTabs(
  chosen: ReviewTab,
  getHref: (changes: ListChanges) => string,
): LinkTab[] {
  return REVIEW_TABS.map(({ value, label }) => ({
    label,
    href: getHref({ status: value }),
    isCurrent: value === chosen.value,
    count: undefined,
  }))
}
