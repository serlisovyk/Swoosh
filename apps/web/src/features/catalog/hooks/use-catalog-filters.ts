import { useContext } from 'react'
import { CatalogFiltersContext } from '../context'
import { changeAddress } from '../utils'
import { NO_FILTERS } from '../constants'
import type { CatalogChanges } from '../types'

export function useCatalogFilters() {
  const state = useContext(CatalogFiltersContext)

  if (!state) throw new Error('CatalogFiltersProvider is missing')

  const { address, isPending, show } = state

  function changeFilters(changes: CatalogChanges) {
    show(changeAddress(address, changes))
  }

  function resetFilters() {
    changeFilters(NO_FILTERS)
  }

  return { address, isPending, changeFilters, resetFilters }
}
