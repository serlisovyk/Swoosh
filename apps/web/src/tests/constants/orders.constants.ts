import type { MyOrdersQuery } from '@/shared/graphql/generated'

export const LISTED_ORDER: MyOrdersQuery['myOrders']['items'][number] = {
  __typename: 'Order',
  id: 'order-11',
  number: 10011,
  createdAt: '2026-12-26T10:00:00.000Z',
  status: 'PROCESSING',
  total: 15300,
}
