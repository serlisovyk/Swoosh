import { ROUTES } from '@/shared/config'
import {
  ChangeCustomOrderNoteDocument,
  ChangeCustomOrderStatusDocument,
  ChangeMessageNoteDocument,
  ChangeMessageStatusDocument,
  CustomOrderDocument,
  CustomOrdersDocument,
  DeleteCustomOrderDocument,
  DeleteMessageDocument,
  MessageDocument,
  GuestCustomOrdersDocument,
  GuestMessagesDocument,
  MessagesDocument,
} from '@/shared/graphql/generated'
import type { LeadKind, LeadKindSettings } from '../types'
import { LEAD_KIND } from './leads.constants'

export const LEAD_KINDS: Record<LeadKind, LeadKindSettings> = {
  [LEAD_KIND.CUSTOM_ORDER]: {
    tabLabel: 'Custom orders',
    heading: 'Custom order',
    noun: 'custom order',
    listName: 'custom orders',
    document: CustomOrderDocument,
    statusDocument: ChangeCustomOrderStatusDocument,
    noteDocument: ChangeCustomOrderNoteDocument,
    removalDocument: DeleteCustomOrderDocument,
    listPath: ROUTES.CUSTOM_ORDERS,
    toPath: ROUTES.CUSTOM_ORDER,
    searchPlaceholder: 'Name, email or phone',
    emptyMessage: 'No custom orders yet',
    noMatchMessage: 'No custom orders match',
    listDocument: CustomOrdersDocument,
    guestListDocument: GuestCustomOrdersDocument,
  },
  [LEAD_KIND.MESSAGE]: {
    tabLabel: 'Messages',
    heading: 'Message',
    noun: 'message',
    listName: 'messages',
    document: MessageDocument,
    statusDocument: ChangeMessageStatusDocument,
    noteDocument: ChangeMessageNoteDocument,
    removalDocument: DeleteMessageDocument,
    listPath: ROUTES.MESSAGES,
    toPath: ROUTES.MESSAGE,
    searchPlaceholder: 'Name or email',
    emptyMessage: 'No messages yet',
    noMatchMessage: 'No messages match',
    listDocument: MessagesDocument,
    guestListDocument: GuestMessagesDocument,
  },
}

export const KINDS_BY_TYPENAME = {
  IndividualOrder: LEAD_KIND.CUSTOM_ORDER,
  ContactRequest: LEAD_KIND.MESSAGE,
}
