import { and, eq, isNull, or, type SQL } from 'drizzle-orm'
import type { User } from '@/modules/identity/users'
import { orders } from './orders.tables'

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
