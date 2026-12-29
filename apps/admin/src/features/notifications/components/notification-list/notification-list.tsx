import { Button, LoadFailure, Spinner } from '@swoosh/ui'
import { useMarkAllReadMutation, useNotificationsQuery } from '../../queries'
import type { NotificationListProps } from '../../types'
import { NotificationItem } from '../notification-item'
import styles from './notification-list.module.css'

export function NotificationList({ onFollow }: NotificationListProps) {
  const { notifications, errorMessage, reload } = useNotificationsQuery()
  const { markAllRead } = useMarkAllReadMutation()

  if (errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={reload} />
  }

  if (!notifications) return <Spinner />

  const [newest] = notifications

  if (!newest) return <p className={styles.empty}>Nothing new</p>

  return (
    <div className={styles.list}>
      <Button
        variant="outline"
        className={styles.markAll}
        onClick={() => void markAllRead(newest.id)}
      >
        Mark all as read
      </Button>
      <ul className={styles.items}>
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onFollow={onFollow}
          />
        ))}
      </ul>
    </div>
  )
}
