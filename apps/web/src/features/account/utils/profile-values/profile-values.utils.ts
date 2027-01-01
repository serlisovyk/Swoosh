import type { CurrentUser } from '@/shared/session'
import type { ProfileValues } from '../../types'

export function toProfileValues(user: CurrentUser): ProfileValues {
  return { name: user.name?.trim() ?? '', phone: user.phone ?? '' }
}
