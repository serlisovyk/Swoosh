import type { StatusCount } from '../types'

export function toEveryStatusCount<Status>(
  statuses: Status[],
  counts: StatusCount<Status>[],
): StatusCount<Status>[] {
  const countByStatus = new Map(
    counts.map(({ status, count }) => [status, count]),
  )

  return statuses.map((status) => ({
    status,
    count: countByStatus.get(status) ?? 0,
  }))
}
