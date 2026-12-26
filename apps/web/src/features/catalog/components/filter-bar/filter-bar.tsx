import { CategoryFilter } from '../category-filter'
import { PriceFilter } from '../price-filter'
import { ResetFilters } from '../reset-filters'
import { COLOR_GROUP, MATERIAL_GROUP, SIZE_GROUP } from '../../constants'
import type { FilterOptionsProps } from '../../types'
import { CheckboxDropdown } from './checkbox-dropdown'
import styles from './filter-bar.module.css'

export function FilterBar({ options }: FilterOptionsProps) {
  const { categories, sizes, colors, materials, price } = options

  return (
    <fieldset className={styles.bar} aria-label="Filters">
      <div className={styles.cell}>
        <CategoryFilter categories={categories} />
      </div>
      <CheckboxDropdown group={SIZE_GROUP} options={sizes} />
      {price && (
        <div className={styles.cell}>
          <PriceFilter price={price} className={styles.price} />
        </div>
      )}
      <CheckboxDropdown group={COLOR_GROUP} options={colors} />
      <CheckboxDropdown group={MATERIAL_GROUP} options={materials} />
      <ResetFilters className={styles.cell} />
    </fieldset>
  )
}
