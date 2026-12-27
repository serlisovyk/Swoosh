import { SCHEMA_CONTEXT } from '../../constants'
import type { BreadcrumbsData, PageBreadcrumbsProps } from '../../types'
import { toAbsoluteUrl } from '../absolute-url'

export function toBreadcrumbsData(
  links: PageBreadcrumbsProps['links'],
  current: string,
): BreadcrumbsData {
  const linkItems = links.map(({ label, href }, index) => ({
    '@type': 'ListItem' as const,
    position: index + 1,
    name: label,
    item: toAbsoluteUrl(href),
  }))
  const currentItem = {
    '@type': 'ListItem' as const,
    position: links.length + 1,
    name: current,
  }

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: [...linkItems, currentItem],
  }
}
