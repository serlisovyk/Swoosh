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

export interface PageTitleViewProps {
  page: SitePage
}

export interface PageTitleEditorProps {
  pageTitle: ShownPageTitle
}

export interface PageTitleFieldsClassNames {
  texts: string | undefined
  field: string | undefined
  preview: string | undefined
  actions: string | undefined
}

export interface PageTitleFieldsParts {
  page: SitePage
  isGuest: boolean
  classNames: PageTitleFieldsClassNames
}

export interface FieldLinesProps {
  id: string
  codeText: string
  lengthLine: string
}

export interface SearchPreviewProps {
  page: SitePage
  title?: string | undefined
  description?: string | undefined
}

export interface DefaultButtonProps {
  isDisabled: boolean
}
