import type {
  CustomerOrdersQuery,
  CustomerQuery,
  CustomersQuery,
} from '@/shared/graphql/generated'

export type CustomerRow = CustomersQuery['users']['items'][number]

export type CustomerData = CustomerQuery['customer']

export type CustomerOrderRow =
  CustomerOrdersQuery['customerOrders']['items'][number]

export interface CustomerCellProps {
  customer: CustomerRow
}

export interface CustomerOrdersProps {
  customerId: string
}

export interface CustomerViewProps {
  id: string
}

export interface CustomerPartProps {
  customer: CustomerData
}
