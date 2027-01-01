import type { ComponentPropsWithRef, ComponentType } from 'react'
import type { AppLinkProps } from '@/shared/types'

export type ListChanges = Record<string, string>

export interface ChangeOptions {
  isReplacing?: boolean
}

export interface FilterOption {
  value: string
  label: string
}

export interface PriceCellProps {
  price: number
  oldPrice: number | null
}

export interface IdentifiedRow {
  id: string
}

export interface StatusCount {
  status: string
  count: number
}

export interface StatusTabOption extends FilterOption {
  status: string | undefined
}

export interface StatusTabsParts {
  options: StatusTabOption[]
  statusCounts: StatusCount[] | undefined
  chosen: string
  getHref: (changes: ListChanges) => string
  leftOutOfAll?: string
}

export interface LinkTab {
  label: string
  href: string
  isCurrent: boolean
  count: number | undefined
}

export interface LinkTabsProps {
  'aria-label': string
  tabs: LinkTab[]
  shouldKeepScroll?: boolean
}

export interface LinkTabItemProps {
  tab: LinkTab
  shouldKeepScroll: boolean
}

export interface SearchFieldProps extends Pick<
  ComponentPropsWithRef<'input'>,
  'ref' | 'placeholder' | 'className' | 'maxLength'
> {
  label: string
  value: string
  onSearch: (search: string) => void
}

export interface ListFooterProps {
  page: number
  pageSize: number
  shownCount: number
  total: number
  getPageHref: (page: number) => string
  linkAs?: ComponentType<AppLinkProps>
}

export interface NothingFoundProps {
  message: string
  clearLabel: string
  onClear: (() => void) | undefined
}

export interface ListNoticeProps {
  errorMessage: string | undefined
  hasNoItems: boolean
  emptyMessage: string
  noMatchMessage: string
  clearLabel: string
  onRetry: () => Promise<void>
  onClear: (() => void) | undefined
}
