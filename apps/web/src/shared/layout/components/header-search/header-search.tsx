'use client'

import type { ToggleEvent } from 'react'
import { IconButton } from '@swoosh/ui'
import { SearchForm } from '@/shared/components'
import { usePopover } from '@/shared/hooks'
import type { HeaderSearchProps } from '../../types'
import styles from './header-search.module.css'

export function HeaderSearch({ className }: HeaderSearchProps) {
  const { panelId, panelRef, close, closeOnLeave } = usePopover()

  function handleToggle({ newState }: ToggleEvent) {
    if (newState === 'open') panelRef.current?.querySelector('input')?.focus()
  }

  return (
    <>
      <IconButton
        icon="search"
        aria-label="Open search"
        popoverTarget={panelId}
        className={className}
      />
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        tabIndex={-1}
        className={styles.panel}
        onToggle={handleToggle}
        onBlur={closeOnLeave}
      >
        <SearchForm variant="header" onSubmit={close} />
      </div>
    </>
  )
}
