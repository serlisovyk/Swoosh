import type { PropsWithChildren } from 'react'
import type { TableColumn } from '@swoosh/ui'
import type {
  StaffAccountsQuery,
  StaffInvitationsQuery,
} from '@/shared/graphql/generated'

export type StaffAccount = StaffAccountsQuery['users']['items'][number]

export type Invitation =
  StaffInvitationsQuery['staffInvitations']['items'][number]

export type StaffTableRow = StaffAccount | Invitation

export interface InvitationState {
  isEnded: boolean
  text: string
}

export interface PersonProps {
  name: string | null
  email: string
  isOwn?: boolean
}

export interface InvitationCellProps {
  invitation: Invitation
}

export interface StaffColumnsParts {
  userId: string | undefined
}

export interface StaffListProps {
  page: number
  rows: StaffAccount[]
  total: number
  isLoading: boolean
  errorMessage: string | undefined
  getPageHref: (page: number) => string
  onRetry: () => Promise<void>
}

export interface InvitationListProps {
  rows: Invitation[]
  isLoading: boolean
  errorMessage: string | undefined
  onRetry: () => Promise<void>
}

export interface TitledTableProps<
  Row extends StaffTableRow,
> extends PropsWithChildren {
  title: string
  resultsId?: string
  columns: TableColumn<Row>[]
  rows: Row[]
  isLoading: boolean
  errorMessage: string | undefined
  onRetry: () => Promise<void>
}
