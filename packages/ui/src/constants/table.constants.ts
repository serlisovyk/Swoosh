export const SKELETON_ROWS = ['first', 'second', 'third', 'fourth', 'fifth']

export const SORT_DIRECTION = {
  ASCENDING: 'ascending',
  DESCENDING: 'descending',
} as const

export const SORT_ICONS = {
  [SORT_DIRECTION.ASCENDING]: 'chevron-up',
  [SORT_DIRECTION.DESCENDING]: 'chevron-down',
} as const
