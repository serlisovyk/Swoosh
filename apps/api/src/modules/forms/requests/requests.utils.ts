import { eq, ilike, ne, or, type SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'
import { toContainsPattern, toEveryStatusCount } from '@/shared/utils'
import type { GuestRequest, RequestStatusCount } from './requests.models'
import { REQUEST_STATUS, type RequestStatus } from './requests.enums'

export function toStatusFilter(
  column: PgColumn,
  status?: RequestStatus | null,
): SQL {
  if (!status) return ne(column, REQUEST_STATUS.SPAM)

  return eq(column, status)
}

export function toSearchFilter(
  columns: PgColumn[],
  search?: string | null,
): SQL | undefined {
  if (!search) return

  const pattern = toContainsPattern(search)

  return or(...columns.map((column) => ilike(column, pattern)))
}

export function toRequestStatusCounts(
  counts: RequestStatusCount[],
): RequestStatusCount[] {
  return toEveryStatusCount(Object.values(REQUEST_STATUS), counts)
}

export function toGuestRequest({
  id,
  createdAt,
  status,
}: GuestRequest): GuestRequest {
  return { id, createdAt, status }
}
