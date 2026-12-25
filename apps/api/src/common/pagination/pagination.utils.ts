import type { PaginationInput } from './pagination.input'
import type { PageWindow } from './pagination.types'

export function toPageWindow({ page, pageSize }: PaginationInput): PageWindow {
  return { limit: pageSize, offset: (page - 1) * pageSize }
}
