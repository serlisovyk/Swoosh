import type { StatusTabsParts } from '../../types'

export function toStatusTabs({
  options,
  statusCounts,
  chosen,
  getHref,
  leftOutOfAll,
}: StatusTabsParts) {
  return options.map(({ value, label, status }) => {
    const counted = statusCounts?.filter((statusCount) => {
      if (status) return statusCount.status === status

      return statusCount.status !== leftOutOfAll
    })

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
