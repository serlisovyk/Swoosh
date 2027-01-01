import type { LinkTabsProps } from '../../types'
import { LinkTabItem } from './link-tab-item'
import styles from './link-tabs.module.css'

export function LinkTabs({
  'aria-label': label,
  tabs,
  shouldKeepScroll = false,
}: LinkTabsProps) {
  return (
    <nav aria-label={label}>
      <ul className={styles.tabs}>
        {tabs.map((tab) => (
          <LinkTabItem
            key={tab.label}
            tab={tab}
            shouldKeepScroll={shouldKeepScroll}
          />
        ))}
      </ul>
    </nav>
  )
}
