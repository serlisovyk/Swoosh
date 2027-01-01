import type {
  AdminSearchQuery,
  GuestSearchQuery,
} from '@/shared/graphql/generated'
import type { SEARCH_VIEWER } from '../constants'

export type SearchViewer = (typeof SEARCH_VIEWER)[keyof typeof SEARCH_VIEWER]

export type AdminSearchData = AdminSearchQuery['adminSearch']

export type GuestSearchData = GuestSearchQuery['guestSearch']

export type FoundOrder =
  | AdminSearchData['orders']['items'][number]
  | GuestSearchData['orders']['items'][number]

export type FoundCustomer = NonNullable<
  AdminSearchData['customers']
>['items'][number]

export type FoundRequest =
  | AdminSearchData['individualOrders']['items'][number]
  | AdminSearchData['contactRequests']['items'][number]

export type FoundProduct = GuestSearchData['products']['items'][number]

export interface SearchSection {
  key: string
  heading: string
  allNoun: string
  listPath: string
}

export interface SearchResult {
  id: string
  href: string
  title: string
  detail?: string
  isWholeList?: boolean
}

export interface SearchGroup {
  key: string
  heading: string
  results: SearchResult[]
}

export interface SearchGroupParts {
  section: SearchSection
  results: SearchResult[]
  total: number
  text: string
}

export interface SearchStatusParts {
  viewer: SearchViewer
  text: string
  isTooShort: boolean
  isSearching: boolean
  hasFailed: boolean
  foundCount: number
}

export interface SearchStatus {
  message: string
  isShown: boolean
}

export interface SearchShortcut {
  label: string
  keys: string
}

export interface SearchWindowProps {
  viewer: SearchViewer
}

export interface SearchPanelProps extends SearchWindowProps {
  onClose: () => void
}

export interface SearchListProps {
  listId: string
  activeId: string | undefined
  onActivate: (resultId: string) => void
  onFollow: () => void
}

export interface SearchResultsProps extends SearchListProps {
  groups: SearchGroup[]
}

export interface SearchResultGroupProps extends SearchListProps {
  group: SearchGroup
}

export interface SearchResultItemProps extends SearchListProps {
  result: SearchResult
}
