import type { RequestKind } from './requests.types'

export const REQUEST_KINDS: RequestKind[] = [
  {
    title: 'custom orders',
    table: 'individual_orders',
    list: 'individualOrders',
    guestList: 'guestIndividualOrders',
    single: 'individualOrder',
    input: 'IndividualOrdersInput',
    changeStatus: 'changeIndividualOrderStatus',
    statusAction: 'INDIVIDUAL_ORDER_STATUS_CHANGED',
    changeNote: 'changeIndividualOrderNote',
    noteAction: 'INDIVIDUAL_ORDER_NOTE_CHANGED',
    remove: 'deleteIndividualOrder',
    removalAction: 'INDIVIDUAL_ORDER_DELETED',
    namesFoundByPhone: ['first'],
  },
  {
    title: 'messages',
    table: 'contact_requests',
    list: 'contactRequests',
    guestList: 'guestContactRequests',
    single: 'contactRequest',
    input: 'ContactRequestsInput',
    changeStatus: 'changeContactRequestStatus',
    statusAction: 'CONTACT_REQUEST_STATUS_CHANGED',
    changeNote: 'changeContactRequestNote',
    noteAction: 'CONTACT_REQUEST_NOTE_CHANGED',
    remove: 'deleteContactRequest',
    removalAction: 'CONTACT_REQUEST_DELETED',
    namesFoundByPhone: [],
  },
]
