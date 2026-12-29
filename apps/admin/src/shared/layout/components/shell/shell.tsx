import type { ShellProps } from '../../types'
import { SideMenu } from '../side-menu'
import { TopBar } from '../top-bar'
import styles from './shell.module.css'

export function Shell({
  children,
  notificationBell,
  ...userPanel
}: ShellProps) {
  return (
    <div className={styles.shell}>
      <TopBar {...userPanel} />
      {notificationBell && (
        <div className={styles.bell}>{notificationBell}</div>
      )}
      <aside className={styles.side}>
        <SideMenu {...userPanel} />
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  )
}
