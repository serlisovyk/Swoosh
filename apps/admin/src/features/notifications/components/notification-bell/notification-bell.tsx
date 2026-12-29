import { Dialog, IconButton, useOpen } from '@swoosh/ui'
import { useReloadOpenPage } from '../../hooks'
import { useMarkReadMutation, useUnreadCountQuery } from '../../queries'
import { toBellLabel } from '../../utils'
import { EVENT_LINKS } from '../../constants'
import type { NotificationData } from '../../types'
import { NotificationList } from '../notification-list'
import styles from './notification-bell.module.css'

export function NotificationBell() {
  const { isOpen, open, close } = useOpen()
  const { unreadCount, reloadUnreadCount } = useUnreadCountQuery()
  const { markRead } = useMarkReadMutation()
  const { reloadOpenPage } = useReloadOpenPage()

  function handleOpen() {
    open()
    void reloadUnreadCount()
  }

  function handleFollow(notification: NotificationData) {
    const { event, subjectId, isRead } = notification

    const path = EVENT_LINKS[event].toPath(subjectId)

    close()
    void reloadOpenPage(path)

    if (!isRead) void markRead(notification)
  }

  return (
    <>
      <IconButton
        icon="bell"
        count={unreadCount}
        aria-label={toBellLabel(unreadCount)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={styles.button}
        onClick={handleOpen}
      />
      <Dialog title="Notifications" isOpen={isOpen} onClose={close}>
        {isOpen && <NotificationList onFollow={handleFollow} />}
      </Dialog>
    </>
  )
}
