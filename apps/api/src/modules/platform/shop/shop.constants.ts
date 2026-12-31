import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const PICKUP_SHOP_NOT_FOUND_MESSAGE = 'Shop not found'

export const LAST_OPEN_SHOP_MESSAGE = 'The last open shop can not be closed'

export const CONTACTS_SUBJECT_NAME = 'Contacts'

export const DELIVERY_PRICES_SUBJECT_NAME = 'Delivery prices'

export const PICKUP_SHOPS_LIMIT = 100

export const SHOP_PHONE_MAX_LENGTH = 30

export const SHOP_ADDRESS_MAX_LENGTH = 200

export const OPENING_HOURS_MAX_LENGTH = 100

export const SHOP_PHONE_PATTERN = /^[\d ()+-]+$/

export const ONE_LINE_PATTERN = /^.*$/

export const PICKUP_SHOP_NAME_INDEX = 'pickup_shops_name_unique'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [PICKUP_SHOP_NAME_INDEX, { name: FIELD_ERROR_CODE.TAKEN }],
])
