import type { LinkTab, ListChanges } from '@/shared/list'
import { STATUS_OPTIONS } from '../../constants'
import type { OrdersData } from '../../types'

export function toStatusTabs(
  statusCounts: OrdersData['statusCounts'] | undefined,
  chosen: string,
  getHref: (changes: ListChanges) => string,
): LinkTab[] {
  return STATUS_OPTIONS.map(({ value, label, status }) => {
    const counted = statusCounts?.filter(
      (statusCount) => !status || statusCount.status === status,
    )
    const count = counted?.reduce((sum, statusCount) => {
      return sum + statusCount.count
    }, 0)

    return {
      label,
      href: getHref({ status: value }),
      isCurrent: value === chosen,
      count,
    }
  })
}
