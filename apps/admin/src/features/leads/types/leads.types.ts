import type { TypedDocumentNode } from '@graphql-typed-document-node/core'
import type {
  ChangeCustomOrderNoteMutation,
  ChangeCustomOrderStatusMutation,
  ChangeMessageNoteMutation,
  ChangeMessageStatusMutation,
  CustomOrderQuery,
  CustomOrdersQuery,
  DeleteCustomOrderMutation,
  DeleteMessageMutation,
  GuestCustomOrdersQuery,
  GuestMessagesQuery,
  GuestRequestsInput,
  IndividualOrdersInput,
  MessageQuery,
  MessagesQuery,
  RequestNoteInput,
  RequestStatus,
  RequestStatusInput,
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

export type Lead = CustomOrderQuery['lead'] | MessageQuery['lead']

export type LeadQuery = CustomOrderQuery | MessageQuery

export type LeadStatusMutation =
  | ChangeCustomOrderStatusMutation
  | ChangeMessageStatusMutation

export type LeadNoteMutation =
  | ChangeCustomOrderNoteMutation
  | ChangeMessageNoteMutation

export type LeadRemovalMutation =
  | DeleteCustomOrderMutation
  | DeleteMessageMutation

export interface LeadStatusOption extends StatusTabOption {
  status: RequestStatus | undefined
}

export interface LeadsVariables {
  input: LeadsInput
}

export interface GuestLeadsVariables {
  input: GuestRequestsInput
}

export interface LeadStatusChoice {
  value: RequestStatus
  label: string
}

export interface LeadVariables {
  id: string
}

export interface LeadStatusVariables extends LeadVariables {
  input: RequestStatusInput
}

export interface LeadNoteVariables extends LeadVariables {
  input: RequestNoteInput
}

export interface LeadKindSettings {
  tabLabel: string
  heading: string
  noun: string
  listName: string
  document: TypedDocumentNode<LeadQuery, LeadVariables>
  statusDocument: TypedDocumentNode<LeadStatusMutation, LeadStatusVariables>
  noteDocument: TypedDocumentNode<LeadNoteMutation, LeadNoteVariables>
  removalDocument: TypedDocumentNode<LeadRemovalMutation, LeadVariables>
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

export interface NameCellProps extends LeadCellProps {
  kind: LeadKind
}

export interface LeadViewProps {
  kind: LeadKind
  id: string
}

export interface LeadPartProps {
  kind: LeadKind
  lead: Lead
}

export interface LeadStatusProps extends LeadPartProps {
  onGone: () => Promise<void>
}

export type LeadPageProps = Pick<LeadViewProps, 'kind'>
