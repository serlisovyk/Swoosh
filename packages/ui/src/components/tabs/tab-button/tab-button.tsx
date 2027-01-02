import { getPanelId, getTabId } from '@ui/utils'
import type { TabButtonProps } from '@ui/types'
import styles from '../tabs.module.css'

export function TabButton({
  baseId,
  tab,
  isSelected,
  onClick,
  onKeyDown,
}: TabButtonProps) {
  const { id, label } = tab

  return (
    <button
      type="button"
      role="tab"
      id={getTabId(baseId, id)}
      aria-controls={getPanelId(baseId, id)}
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      className={styles.tab}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {label}
    </button>
  )
}
