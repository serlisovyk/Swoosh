'use client'

import { RangeSlider } from '@swoosh/ui'
import { useCatalogFilters } from '../../hooks'
import { formatDollars } from '../../utils'
import type { PriceFilterProps } from '../../types'

export function PriceFilter({ price, className }: PriceFilterProps) {
  const { address, changeFilters } = useCatalogFilters()

  const value = {
    from: address.minPrice ?? price.min,
    to: address.maxPrice ?? price.max,
  }

  function handleValueCommit({ from, to }: typeof value) {
    const minPrice = from > price.min ? from : undefined
    const maxPrice = to < price.max ? to : undefined

    changeFilters({ minPrice, maxPrice })
  }

  return (
    <RangeSlider
      label="Price"
      min={price.min}
      max={price.max}
      value={value}
      formatValue={formatDollars}
      onValueCommit={handleValueCommit}
      className={className}
    />
  )
}
