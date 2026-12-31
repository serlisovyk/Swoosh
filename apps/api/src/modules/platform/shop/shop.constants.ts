import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const PICKUP_SHOP_NOT_FOUND_MESSAGE = 'Shop not found'

export const PICKUP_SHOPS_LIMIT = 100

export const PICKUP_SHOP_NAME_INDEX = 'pickup_shops_name_unique'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [PICKUP_SHOP_NAME_INDEX, { name: FIELD_ERROR_CODE.TAKEN }],
])
