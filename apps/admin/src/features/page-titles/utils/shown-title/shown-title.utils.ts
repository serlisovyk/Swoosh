import { SHOP_NAME } from '@swoosh/shared'
import { SitePage } from '@/shared/graphql/generated'

export function toShownTitle(page: SitePage, title: string): string {
  if (page === SitePage.HOME) return `${SHOP_NAME} | ${title}`

  return `${title} | ${SHOP_NAME}`
}
