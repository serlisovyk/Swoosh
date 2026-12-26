'use client'

import { Icon } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { hasFilters } from '../../utils'
import type { ResetFiltersProps } from '../../types'
import styles from './reset-filters.module.css'

export function ResetFilters({ className }: ResetFiltersProps) {
  const { address, resetFilters } = useCatalogFilters()

  if (!hasFilters(address)) return

  return (
    <div className={className}>
      <button type="button" className={styles.button} onClick={resetFilters}>
        <Icon name="x" />
        Reset all
      </button>
    </div>
  )
}
