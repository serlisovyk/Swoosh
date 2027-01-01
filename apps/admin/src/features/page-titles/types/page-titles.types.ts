import type { PageTitlesQuery, SitePage } from '@/shared/graphql/generated'

export type ShownPageTitle = PageTitlesQuery['pageTitles'][number]

export type PageTexts = Pick<ShownPageTitle, 'title' | 'description'>

export interface SitePageDetails {
  name: string
  path: string
  note?: string
}

export interface PageTitleRow extends ShownPageTitle {
  id: SitePage
}

export interface PageCellProps {
  page: SitePage
}
