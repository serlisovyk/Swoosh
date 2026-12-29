import type { RequestKind } from './requests.types'

export const REQUEST_KINDS: RequestKind[] = [
  {
    title: 'custom orders',
    table: 'individual_orders',
    list: 'individualOrders',
    input: 'IndividualOrdersInput',
    changeStatus: 'changeIndividualOrderStatus',
    namesFoundByPhone: ['first'],
  },
  {
    title: 'messages',
    table: 'contact_requests',
    list: 'contactRequests',
    input: 'ContactRequestsInput',
    changeStatus: 'changeContactRequestStatus',
    namesFoundByPhone: [],
  },
]
