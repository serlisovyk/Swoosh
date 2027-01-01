import type { CustomerQuery, CustomersQuery } from '@/shared/graphql/generated'

export type CustomerRow = CustomersQuery['users']['items'][number]

export type CustomerData = CustomerQuery['customer']

export interface CustomerCellProps {
  customer: CustomerRow
}

export interface CustomerViewProps {
  id: string
}

export interface CustomerPartProps {
  customer: CustomerData
}
