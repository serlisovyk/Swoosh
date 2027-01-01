import type { CurrentUser } from '@/shared/session'

export function toCustomOrderValues(user: CurrentUser | undefined) {
  return {
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    email: user?.email ?? '',
  }
}
