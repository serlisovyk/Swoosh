import type { BuyerData } from '../../types'

export function isStaffOrder<Order extends object>(
  order: Order,
): order is Extract<Order, BuyerData> {
  return 'email' in order
}
