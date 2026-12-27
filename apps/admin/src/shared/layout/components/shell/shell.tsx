import type { ShellProps } from '../../types'
import { SideMenu } from '../side-menu'
import styles from './shell.module.css'

export function Shell({ children, ...userPanel }: ShellProps) {
  return (
    <div className={styles.shell}>
      <aside className={styles.side}>
        <SideMenu {...userPanel} />
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  )
}
