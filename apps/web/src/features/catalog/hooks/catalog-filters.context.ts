import { createContext } from 'react'
import type { CatalogFiltersState } from '../types'

export const CatalogFiltersContext = createContext<
  CatalogFiltersState | undefined
>(undefined)
