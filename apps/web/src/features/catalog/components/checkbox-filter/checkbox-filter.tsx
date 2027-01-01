'use client'

import { Checkbox } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { toggleValue } from '../../utils'
import type { CheckboxFilterProps } from '../../types'
import styles from './checkbox-filter.module.css'

export function CheckboxFilter({ group, options }: CheckboxFilterProps) {
  const { address, changeFilters } = useCatalogFilters()

  const chosen = address[group.list]

  function handleToggle(option: string) {
    changeFilters({ [group.list]: toggleValue(chosen, option) })
  }

  return (
    <fieldset className={styles.filter}>
      <legend className={styles.legend}>{group.title}</legend>
      <ul className={group.isGrid ? styles.grid : styles.list}>
        {options.map((option) => (
          <li key={option}>
            <Checkbox
              label={option}
              checked={chosen.includes(option)}
              onChange={() => handleToggle(option)}
            />
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
