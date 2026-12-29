import type { TypedDocumentNode } from '@graphql-typed-document-node/core'
import type {
  CustomOrdersQuery,
  GuestCustomOrdersQuery,
  GuestMessagesQuery,
  GuestRequestsInput,
  IndividualOrdersInput,
  MessagesQuery,
  RequestStatus,
} from '@/shared/graphql/generated'
import type { StatusTabOption } from '@/shared/list'
import type { LEAD_KIND } from '../constants'

export type LeadKind = (typeof LEAD_KIND)[keyof typeof LEAD_KIND]

export type LeadsInput = IndividualOrdersInput

export type GuestLeadsInput = GuestRequestsInput

export type LeadsQuery = CustomOrdersQuery | MessagesQuery

export type GuestLeadsQuery = GuestCustomOrdersQuery | GuestMessagesQuery

export type StaffLeadRow = LeadsQuery['leads']['items'][number]

export type LeadsData = LeadsQuery['leads'] | GuestLeadsQuery['leads']

export type LeadRow = LeadsData['items'][number]

export interface LeadStatusOption extends StatusTabOption {
  status: RequestStatus | undefined
}

export interface LeadsVariables {
  input: LeadsInput
}

export interface GuestLeadsVariables {
  input: GuestRequestsInput
}

export interface LeadKindSettings {
  tabLabel: string
  listPath: string
  toPath: (id: string) => string
  searchPlaceholder: string
  emptyMessage: string
  noMatchMessage: string
  listDocument: TypedDocumentNode<LeadsQuery, LeadsVariables>
  guestListDocument: TypedDocumentNode<GuestLeadsQuery, GuestLeadsVariables>
}

export interface LeadsAddress {
  status: string
  search: string
}

export interface LeadListProps {
  kind: LeadKind
}

export interface LeadKindTabsProps {
  kind: LeadKind
}

export interface LeadCellProps {
  lead: LeadRow
}
