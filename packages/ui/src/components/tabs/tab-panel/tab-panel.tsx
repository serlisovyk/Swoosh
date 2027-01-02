import { getPanelId, getTabId } from '@ui/utils'
import type { TabPanelProps } from '@ui/types'
import styles from '../tabs.module.css'

export function TabPanel({ baseId, tab, isSelected }: TabPanelProps) {
  const { id, content } = tab

  return (
    <div
      role="tabpanel"
      id={getPanelId(baseId, id)}
      aria-labelledby={getTabId(baseId, id)}
      hidden={!isSelected}
      tabIndex={0}
      className={styles.panel}
    >
      {content}
    </div>
  )
}
