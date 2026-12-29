import { IconButton } from '@swoosh/ui'
import { useUnreadCountQuery } from '../../queries'
import { toBellLabel } from '../../utils'
import styles from './notification-bell.module.css'

export function NotificationBell() {
  const { unreadCount } = useUnreadCountQuery()

  return (
    <IconButton
      icon="bell"
      count={unreadCount}
      aria-label={toBellLabel(unreadCount)}
      className={styles.button}
    />
  )
}
