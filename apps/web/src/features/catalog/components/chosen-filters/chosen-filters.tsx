'use client'

import { Icon } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { listChosenFilters } from '../../utils'
import type { ChosenFiltersProps } from '../../types'
import { ResetFilters } from '../reset-filters'
import styles from './chosen-filters.module.css'

export function ChosenFilters({ categories }: ChosenFiltersProps) {
  const { address, changeFilters } = useCatalogFilters()

  const chosenFilters = listChosenFilters(address, categories)

  if (chosenFilters.length === 0) return

  return (
    <div className={styles.chosen}>
      <ul className={styles.list} aria-label="Chosen filters">
        {chosenFilters.map(({ id, label, changes }) => (
          <li key={id}>
            <button
              type="button"
              className={styles.button}
              onClick={() => changeFilters(changes)}
            >
              <span className={styles.action}>Remove</span> {label}
              <Icon name="x" />
            </button>
          </li>
        ))}
      </ul>
      <ResetFilters />
    </div>
  )
}
