export const NOTIFICATIONS = `query ($input: NotificationsInput!) {
  notifications(input: $input) {
    total
    items { id createdAt event subjectId subjectName isRead }
  }
}`

export const UNREAD_COUNT = 'query { unreadNotificationCount }'

export const MARK_READ = `mutation ($id: Int!) {
  markNotificationRead(id: $id)
}`

export const MARK_ALL_READ = `mutation ($upTo: Int!) {
  markAllNotificationsRead(upTo: $upTo)
}`
