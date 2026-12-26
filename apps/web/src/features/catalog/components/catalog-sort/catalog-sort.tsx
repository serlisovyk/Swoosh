'use client'

import { Select } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { getDefaultSort, getSortOptions } from '../../utils'

export function CatalogSort() {
  const { address, changeFilters } = useCatalogFilters()

  const sortOptions = getSortOptions(address.search)

  function handleValueChange(value: string) {
    const option = sortOptions.find((offered) => offered.value === value)

    changeFilters({ sort: option?.value ?? getDefaultSort(address.search) })
  }

  return (
    <Select
      label="Sort:"
      isLabelInline
      options={sortOptions}
      value={address.sort}
      onValueChange={handleValueChange}
    />
  )
}
