import {
  DEFAULT_SORT,
  SEARCH_SORT,
  SEARCH_SORT_OPTIONS,
  SORT_OPTIONS,
} from '../../constants'

export function getDefaultSort(search: string | undefined) {
  if (search) return SEARCH_SORT

  return DEFAULT_SORT
}

export function getSortOptions(search: string | undefined) {
  if (search) return SEARCH_SORT_OPTIONS

  return SORT_OPTIONS
}
