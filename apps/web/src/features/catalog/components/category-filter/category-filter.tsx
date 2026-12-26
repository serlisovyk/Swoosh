'use client'

import { Select } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { ALL_CATEGORIES_OPTION } from '../../constants'
import type { CategoryFilterProps } from '../../types'

export function CategoryFilter({ categories }: CategoryFilterProps) {
  const { address, changeFilters } = useCatalogFilters()

  const categoryOptions = categories.map(({ name, slug }) => ({
    value: slug,
    label: name,
  }))

  return (
    <Select
      label="Category"
      variant="plain"
      isLabelInline
      options={[ALL_CATEGORIES_OPTION, ...categoryOptions]}
      value={address.category ?? ''}
      onValueChange={(slug) => changeFilters({ category: slug || undefined })}
    />
  )
}
