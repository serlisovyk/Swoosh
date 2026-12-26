'use client'

import { Button, Drawer, Icon } from '@swoosh/ui'
import { useOpen } from '@/shared/hooks'
import { useCatalogFilters } from '../../hooks'
import { CategoryFilter } from '../category-filter'
import { PriceFilter } from '../price-filter'
import { ResetFilters } from '../reset-filters'
import { formatProductCount } from '../../utils'
import type { FilterPanelProps } from '../../types'
import { CheckboxSections } from './checkbox-sections'
import styles from './filter-panel.module.css'

export function FilterPanel({ options, total }: FilterPanelProps) {
  const { isOpen, open, close } = useOpen()
  const { isPending } = useCatalogFilters()

  const isCounted = total !== undefined && !isPending
  const showLabel = isCounted
    ? `Show ${formatProductCount(total)}`
    : 'Show products'

  return (
    <>
      <div className={styles.panel}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          onClick={open}
        >
          <Icon name="menu" />
          Show filters
        </button>
      </div>
      <Drawer aria-label="Filters" isOpen={isOpen} onClose={close}>
        <div className={styles.content}>
          <p className={styles.title}>Filters</p>
          <CategoryFilter categories={options.categories} />
          <CheckboxSections options={options} />
          {options.price && <PriceFilter price={options.price} />}
          <Button onClick={close}>{showLabel}</Button>
          <ResetFilters />
        </div>
      </Drawer>
    </>
  )
}
