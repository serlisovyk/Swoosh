import { and, eq, isNull, ne, notInArray, or, type SQL } from 'drizzle-orm'
import type { User } from '@/modules/identity/users'
import { orders } from './orders.tables'
import { ORDER_STATUS } from './orders.enums'
import { MONEY_RETURNED_STATUSES } from './orders.constants'

export function isOwnedBy({
  id,
  email,
  emailConfirmedAt,
}: User): SQL | undefined {
  const isOwn = eq(orders.userId, id)

  if (!emailConfirmedAt) return isOwn

  const isGuestOrder = and(isNull(orders.userId), eq(orders.email, email))

  return or(isOwn, isGuestOrder)
}

export function isInBuyerTotal(): SQL | undefined {
  const isPaymentKept = or(
    isNull(orders.paymentStatus),
    notInArray(orders.paymentStatus, [...MONEY_RETURNED_STATUSES]),
  )

  return and(ne(orders.status, ORDER_STATUS.CANCELLED), isPaymentKept)
}
