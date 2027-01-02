'use client'

import { useId } from 'react'
import { useTabs } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import type { TabsProps } from '@ui/types'
import { TabButton } from './tab-button'
import { TabPanel } from './tab-panel'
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
          <TabButton
            key={tab.id}
            baseId={baseId}
            tab={tab}
            isSelected={tab.id === selectedId}
            onClick={(event) => handleClick(event, tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          />
        ))}
      </div>
      {tabs.map((tab) => (
        <TabPanel
          key={tab.id}
          baseId={baseId}
          tab={tab}
          isSelected={tab.id === selectedId}
        />
      ))}
    </div>
  )
}
