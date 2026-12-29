import type { NotificationFieldsFragment } from '@/shared/graphql/generated'

export type NotificationData = NotificationFieldsFragment

export type FollowHandler = (notification: NotificationData) => void

export interface EventLink {
  toText: (subjectName: string | null) => string
  toPath: (subjectId: string) => string
}

export interface NotificationListProps {
  onFollow: FollowHandler
}

export interface NotificationItemProps {
  notification: NotificationData
  onFollow: FollowHandler
}
