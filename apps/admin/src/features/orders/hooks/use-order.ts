import { useAdminOrderQuery, useGuestOrderQuery } from '../queries'

export function useOrder(id: string, isGuest: boolean) {
  const staffOrder = useAdminOrderQuery(id, !isGuest)
  const guestOrder = useGuestOrderQuery(id, isGuest)

  if (isGuest) return guestOrder

  return staffOrder
}
