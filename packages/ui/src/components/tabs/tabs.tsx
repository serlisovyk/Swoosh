'use client'

import { useId } from 'react'
import { useTabs } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import type { TabsProps } from '@ui/types'
import styles from './tabs.module.css'

export function Tabs({
  tabs,
  'aria-label': label,
  variant = 'line',
  className,
}: TabsProps) {
  const baseId = useId()
  const { selectedId, handleClick, handleKeyDown } = useTabs(tabs)

  return (
    <div className={joinClassNames(styles.tabs, styles[variant], className)}>
      <div role="tablist" aria-label={label} className={styles.list}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${tab.id}`}
            aria-controls={`${baseId}-panel-${tab.id}`}
            aria-selected={tab.id === selectedId}
            tabIndex={tab.id === selectedId ? 0 : -1}
            className={styles.tab}
            onClick={(event) => handleClick(event, tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={tab.id !== selectedId}
          tabIndex={0}
          className={styles.panel}
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
