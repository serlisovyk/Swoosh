'use client'

import { Select } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { DEFAULT_SORT, SORT_OPTIONS } from '../../constants'

export function CatalogSort() {
  const { address, changeFilters } = useCatalogFilters()

  function handleValueChange(value: string) {
    const option = SORT_OPTIONS.find((offered) => offered.value === value)

    changeFilters({ sort: option?.value ?? DEFAULT_SORT })
  }

  return (
    <Select
      label="Sort:"
      isLabelInline
      options={SORT_OPTIONS}
      value={address.sort}
      onValueChange={handleValueChange}
    />
  )
}
