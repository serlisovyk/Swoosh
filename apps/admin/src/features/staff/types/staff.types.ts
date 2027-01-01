import type { PropsWithChildren } from 'react'
import type { TableColumn } from '@swoosh/ui'
import type {
  StaffAccountsQuery,
  StaffInvitationsQuery,
  UserRole,
} from '@/shared/graphql/generated'
import type { useInvitationRemoval } from '../hooks'

export type StaffAccount = StaffAccountsQuery['users']['items'][number]

export type Invitation =
  StaffInvitationsQuery['staffInvitations']['items'][number]

export type StaffTableRow = StaffAccount | Invitation

export type ReloadStaff = () => Promise<void>

export type ChangeStaffRole = (account: StaffAccount) => void

export type Person = Pick<StaffAccount, 'name' | 'email'>

export type ResendInvitation = (invitation: Invitation) => Promise<void>

export type CancelInvitation = (invitation: Invitation) => void

export type ShowAccount = (email: string, role: UserRole) => Promise<void>

export type FoundAccount = (account: StaffAccount, role: UserRole) => void

export interface InviteRoleOption {
  value: UserRole
  label: string
}

export interface InvitationState {
  isEnded: boolean
  text: string
}

export interface PersonProps {
  name: string | null
  email: string
  isOwn?: boolean
}

export interface InvitationColumnsParts {
  onResend: ResendInvitation
  onCancel: CancelInvitation
}

export interface InvitationActionsProps extends InvitationColumnsParts {
  invitation: Invitation
}

export interface InvitationActionParts {
  rows: Invitation[]
  reload: ReloadStaff
}

export interface InvitationRemovalProps {
  removal: ReturnType<typeof useInvitationRemoval>
}

export interface InvitationCellProps {
  invitation: Invitation
}

export interface StaffColumnsParts {
  userId: string | undefined
  onChangeRole: ChangeStaffRole
}

export interface StaffActionsProps {
  account: StaffAccount
  onChangeRole: ChangeStaffRole
}

export interface InviteValues {
  name: string
  email: string
  role: UserRole
}

export interface InviteFieldsParts {
  takenEmail: string | undefined
  isSearching: boolean
  onChangeRole: ShowAccount
}

export interface TakenAccountActionProps extends InviteFieldsParts {
  email: string
  role: UserRole
}

export interface InviteSaveParts {
  reload: ReloadStaff
  onSaved: () => void
}

export interface TakenAccountParts {
  onClose: () => void
  onFound: FoundAccount
}

export interface InviteDialogProps {
  isOpen: boolean
  reload: ReloadStaff
  onClose: () => void
  onFound: FoundAccount
}

export interface RoleValues {
  role: UserRole
}

export interface RoleTarget {
  account: StaffAccount
  role: UserRole
}

export interface RoleFieldsParts {
  name: string
  isOwn: boolean
}

export interface RoleOutcome extends RoleFieldsParts {
  role: UserRole
}

export interface RoleSaveParts {
  account: StaffAccount
  rows: StaffAccount[]
  reload: ReloadStaff
  onSaved: () => void
}

export interface RoleDialogProps {
  target: RoleTarget
  isOpen: boolean
  rows: StaffAccount[]
  reload: ReloadStaff
  onClose: () => void
}

export interface StaffListProps {
  page: number
  rows: StaffAccount[]
  total: number
  isLoading: boolean
  errorMessage: string | undefined
  getPageHref: (page: number) => string
  onChangeRole: ChangeStaffRole
  onRetry: () => Promise<void>
}

export interface InvitationListProps extends InvitationColumnsParts {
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
