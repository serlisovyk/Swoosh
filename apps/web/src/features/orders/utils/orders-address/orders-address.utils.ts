import { ROUTES } from '@/shared/config'

export function getOrdersHref(page: number) {
  if (page === 1) return ROUTES.ACCOUNT_ORDERS

  return `${ROUTES.ACCOUNT_ORDERS}?page=${page}`
}
