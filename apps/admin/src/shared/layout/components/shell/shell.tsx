import type { ShellProps } from '../../types'
import { SideMenu } from '../side-menu'
import { TopBar } from '../top-bar'
import styles from './shell.module.css'

export function Shell({
  children,
  searchWindow,
  notificationBell,
  ...userPanel
}: ShellProps) {
  return (
    <div className={styles.shell}>
      <TopBar {...userPanel} />
      <div className={styles.tools}>
        {searchWindow}
        {notificationBell}
      </div>
      <aside className={styles.side}>
        <SideMenu {...userPanel} />
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  )
}
