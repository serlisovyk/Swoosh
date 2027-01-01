import { AppLink } from '@/shared/components'
import type { LinkTabItemProps } from '../../../types'
import styles from './link-tab-item.module.css'

export function LinkTabItem({ tab, shouldKeepScroll }: LinkTabItemProps) {
  const { label, href, isCurrent, count } = tab

  return (
    <li>
      <AppLink
        href={href}
        preventScrollReset={shouldKeepScroll}
        aria-current={isCurrent ? 'page' : undefined}
        className={styles.tab}
      >
        {label}
        {count !== undefined && <span className={styles.count}> {count}</span>}
      </AppLink>
    </li>
  )
}
