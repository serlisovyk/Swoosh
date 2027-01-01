import type { CustomersQuery } from '@/shared/graphql/generated'

export type CustomerRow = CustomersQuery['users']['items'][number]

export interface CustomerCellProps {
  customer: CustomerRow
}
