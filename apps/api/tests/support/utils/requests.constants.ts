import type { RequestKind } from './requests.types'

export const REQUEST_KINDS: RequestKind[] = [
  {
    title: 'custom orders',
    table: 'individual_orders',
    list: 'individualOrders',
    single: 'individualOrder',
    input: 'IndividualOrdersInput',
    changeStatus: 'changeIndividualOrderStatus',
    namesFoundByPhone: ['first'],
  },
  {
    title: 'messages',
    table: 'contact_requests',
    list: 'contactRequests',
    single: 'contactRequest',
    input: 'ContactRequestsInput',
    changeStatus: 'changeContactRequestStatus',
    namesFoundByPhone: [],
  },
]
