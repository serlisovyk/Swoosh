import { AppLink } from '@/shared/components'
import { formatDateTime } from '@/shared/utils'
import { EVENT_LINKS } from '../../constants'
import type { NotificationItemProps } from '../../types'
import styles from './notification-item.module.css'

export function NotificationItem({
  notification,
  onFollow,
}: NotificationItemProps) {
  const { event, subjectId, subjectName, createdAt, isRead } = notification

  const { toText, toPath } = EVENT_LINKS[event]

  return (
    <li>
      <AppLink
        href={toPath(subjectId)}
        className={styles.link}
        data-unread={!isRead || undefined}
        onClick={() => onFollow(notification)}
      >
        {!isRead && <span className={styles.hidden}>Unread </span>}
        <span>{toText(subjectName)}</span>
        <span className={styles.time}>{formatDateTime(createdAt)}</span>
      </AppLink>
    </li>
  )
}
