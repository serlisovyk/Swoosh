import type { NotificationEvent } from './notifications.enums'

export interface NewNotification {
  event: NotificationEvent
  subjectId: string
  subjectName?: string
}
