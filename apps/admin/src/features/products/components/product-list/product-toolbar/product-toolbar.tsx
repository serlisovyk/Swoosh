import { NAME_MAX_LENGTH } from '@swoosh/shared'
import { Select } from '@swoosh/ui'
import { useCategoriesQuery } from '@/features/categories'
import { ALL_OPTION, SearchField } from '@/shared/list'
import { toSortOptions } from '../../../utils'
import { GENDER_OPTIONS, STOCK_OPTIONS } from '../../../constants'
import type { ProductToolbarProps } from '../../../types'
import styles from '@/shared/list/styles/toolbar.module.css'

export function ProductToolbar({
  address,
  searchRef,
  onChange,
  onSearch,
}: ProductToolbarProps) {
  const { search, category, gender, stock, sort } = address

  const { categories } = useCategoriesQuery()

  const categoryOptions = categories.map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  return (
    <div className={styles.toolbar}>
      <SearchField
        ref={searchRef}
        label="Search"
        placeholder="Product name"
        maxLength={NAME_MAX_LENGTH}
        value={search}
        onSearch={onSearch}
        className={styles.search}
      />
      <Select
        label="Category"
        options={[ALL_OPTION, ...categoryOptions]}
        value={category}
        onValueChange={(value) => onChange({ category: value })}
        className={styles.filter}
      />
      <Select
        label="Gender"
        options={GENDER_OPTIONS}
        value={gender}
        onValueChange={(value) => onChange({ gender: value })}
        className={styles.filter}
      />
      <Select
        label="Stock"
        options={STOCK_OPTIONS}
        value={stock}
        onValueChange={(value) => onChange({ stock: value })}
        className={styles.filter}
      />
      <Select
        label="Sort"
        options={toSortOptions(search)}
        value={sort}
        onValueChange={(value) => onChange({ sort: value })}
        className={styles.sort}
      />
    </div>
  )
}
