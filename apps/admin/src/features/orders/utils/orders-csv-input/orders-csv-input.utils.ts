import type { AdminOrdersCsvInput } from '@/shared/graphql/generated'
import type { OrdersAddress } from '../../types'
import { toOrdersInput } from '../orders-address'

export function toOrdersCsvInput(address: OrdersAddress): AdminOrdersCsvInput {
  const { page, pageSize, ...input } = toOrdersInput(address, 1)

  return input
}
