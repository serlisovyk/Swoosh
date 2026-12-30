import { ORDER_STATUS } from '@/modules/sales/orders'
import { minutes, toEveryStatusCount } from '@/shared/utils'

export const SEARCH_TEXT_MIN_LENGTH = 2
export const SEARCH_TEXT_MAX_LENGTH = 100
export const SEARCH_GROUP_SIZE = 5

export const SEARCH_GROUP_PAGE = { page: 1, pageSize: SEARCH_GROUP_SIZE }

export const GUEST_SEARCH_LIMIT = { limit: 30, ttl: minutes(1) }

export const NO_GUEST_ORDERS = {
  items: [],
  total: 0,
  statusCounts: toEveryStatusCount(Object.values(ORDER_STATUS), []),
}
