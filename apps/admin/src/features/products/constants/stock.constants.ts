export const STOCK_SAVED_MESSAGE = 'Stock saved'

export const NOT_ENOUGH_MESSAGE =
  'Nothing was saved: a size does not have that many pairs'

export const SIZE_GONE_MESSAGE = 'Nothing was saved: a size is no longer there'

export const MINUS_SIGN = '−'

export const SIZE_FIELD = 'sizeId'

export const CHANGE_PATTERN = /^[+\-−]?\d{0,5}$/

export const REFUSED_FIELD_PATTERN = /^changes\.(\d+)\.(change|sizeId)$/

export const STOCK_STEP = { ADD: 1, TAKE: -1 } as const

export const LIST_STOCK_HINT =
  'Add or take off pairs. Numbers that are not saved are lost when the row is closed or the list changes.'
