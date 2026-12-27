'use client'

import { Icon } from '@swoosh/ui'
import { usePopover } from '@/shared/hooks'
import { useCatalogFilters } from '../../../hooks'
import { formatSelection } from '../../../utils'
import type { CheckboxFilterProps } from '../../../types'
import { CheckboxFilter } from '../../checkbox-filter'
import barStyles from '../filter-bar.module.css'
import styles from './checkbox-dropdown.module.css'

export function CheckboxDropdown({ group, options }: CheckboxFilterProps) {
  const { panelId, panelRef, closeOnLeave } = usePopover()
  const { address } = useCatalogFilters()

  if (options.length === 0) return

  return (
    <div className={barStyles.cell}>
      <div className={styles.dropdown} onBlur={closeOnLeave}>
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
          tabIndex={-1}
          className={styles.panel}
        >
          <CheckboxFilter group={group} options={options} />
        </div>
      </div>
    </div>
  )
}
