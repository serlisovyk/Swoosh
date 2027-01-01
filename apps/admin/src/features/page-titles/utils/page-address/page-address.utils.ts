import type { SitePage } from '@/shared/graphql/generated'
import {
  HOME_PAGE_WORD,
  SITE_PAGE_DETAILS,
} from '../../constants/site-pages.constants'

export function toPageWord(page: SitePage): string {
  const { path } = SITE_PAGE_DETAILS[page]

  return path.slice(1) || HOME_PAGE_WORD
}
