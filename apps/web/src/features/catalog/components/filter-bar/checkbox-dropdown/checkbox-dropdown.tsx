'use client'

import { useId, useRef, type FocusEvent } from 'react'
import { Icon } from '@swoosh/ui'
import { useCatalogFilters } from '../../../hooks'
import { formatSelection } from '../../../utils'
import type { CheckboxFilterProps } from '../../../types'
import { CheckboxFilter } from '../../checkbox-filter'
import barStyles from '../filter-bar.module.css'
import styles from './checkbox-dropdown.module.css'

export function CheckboxDropdown({ group, options }: CheckboxFilterProps) {
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const { address } = useCatalogFilters()

  if (options.length === 0) return

  const handleBlur = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) {
      panelRef.current?.togglePopover(false)
    }
  }

  return (
    <div className={barStyles.cell}>
      <div className={styles.dropdown} onBlur={handleBlur}>
        <button type="button" className={styles.button} popoverTarget={panelId}>
          <span>{group.title}</span>
          <span className={styles.value}>
            {formatSelection(address[group.list], group.unit)}
          </span>
          <Icon name="chevron-down" />
        </button>
        <div
          ref={panelRef}
          id={panelId}
          popover="auto"
          className={styles.panel}
        >
          <CheckboxFilter group={group} options={options} />
        </div>
      </div>
    </div>
  )
}
