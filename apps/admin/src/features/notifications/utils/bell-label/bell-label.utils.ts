import { MAX_SHOWN_COUNT } from '@swoosh/ui'

export function toBellLabel(unreadCount: number) {
  if (unreadCount === 0) return 'Notifications'

  const isOverLimit = unreadCount > MAX_SHOWN_COUNT
  const shownCount = isOverLimit ? `${MAX_SHOWN_COUNT}+` : unreadCount

  return `Notifications, ${shownCount} unread`
}
