import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import type { SitePage } from '@/shared/graphql/generated'
import type { PageTexts } from '../../types'

export function toShownTexts(
  page: SitePage,
  { title = '', description = '' }: Partial<PageTexts>,
): PageTexts {
  const ownTitle = title.trim()
  const ownDescription = description.trim()
  const codeTexts = SITE_PAGE_TEXTS[page]

  return {
    title: ownTitle || codeTexts.title,
    description: ownDescription || codeTexts.description,
  }
}
