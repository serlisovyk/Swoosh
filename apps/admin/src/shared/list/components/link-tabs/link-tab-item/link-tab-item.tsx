import { AppLink } from '@/shared/components'
import type { LinkTabItemProps } from '../../../types'
import styles from '../link-tabs.module.css'

export function LinkTabItem({ tab }: LinkTabItemProps) {
  const { label, href, isCurrent, count } = tab

  return (
    <li>
      <AppLink
        href={href}
        aria-current={isCurrent ? 'page' : undefined}
        className={styles.tab}
      >
        {label}
        {count !== undefined && <span className={styles.count}> {count}</span>}
      </AppLink>
    </li>
  )
}
