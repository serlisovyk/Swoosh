import { SitePage } from '@/shared/graphql/generated'
import { HOME_PAGE_WORD, SITE_PAGE_DETAILS } from '../../constants'

export function toPageWord(page: SitePage): string {
  const { path } = SITE_PAGE_DETAILS[page]

  return path.slice(1) || HOME_PAGE_WORD
}

export function findPage(word: string): SitePage | undefined {
  return Object.values(SitePage).find((page) => toPageWord(page) === word)
}

export function toSearchAddress(webUrl: string, page: SitePage): string {
  const { host } = new URL(webUrl)
  const { path } = SITE_PAGE_DETAILS[page]
  const word = path.slice(1)

  if (!word) return host

  return `${host} › ${word}`
}
