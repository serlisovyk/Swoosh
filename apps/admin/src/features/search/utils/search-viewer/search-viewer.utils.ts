import { UserRole } from '@/shared/graphql/generated'
import { SEARCH_VIEWER } from '../../constants'
import type { SearchViewer } from '../../types'

export function toSearchViewer(role: UserRole | undefined): SearchViewer {
  if (!role) return SEARCH_VIEWER.GUEST

  if (role === UserRole.ADMIN) return SEARCH_VIEWER.ADMIN

  return SEARCH_VIEWER.MANAGER
}
