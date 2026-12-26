'use client'

import { useCatalogFilters } from '../../hooks'
import type { CatalogUpdatingProps } from '../../types'
import styles from './catalog-updating.module.css'

export function CatalogUpdating({ children }: CatalogUpdatingProps) {
  const { isPending } = useCatalogFilters()

  return (
    <div className={styles.updating} aria-busy={isPending}>
      {children}
    </div>
  )
}
