export interface NotificationReply {
  id: number
  createdAt: string
  event: string
  subjectId: string
  subjectName: string | null
  isRead: boolean
}

export interface NotificationsReply {
  data: {
    notifications: { total: number; items: NotificationReply[] }
  }
}

export interface UnreadCountReply {
  data: { unreadNotificationCount: number }
}

export interface EventRow {
  event: string
  subjectId: string
  subjectName: string | null
}
