import { ADDRESS_MAX_LENGTH } from '@swoosh/shared'
import type { FieldMessages } from '@/shared/forms'
import type { AddressInput } from '@/shared/graphql/generated'

export const ADDRESS_FIELDS = [
  'company',
  'region',
  'city',
  'street',
  'house',
  'postalCode',
] as const

export const EMPTY_ADDRESS: AddressInput = {
  company: null,
  region: null,
  city: null,
  street: null,
  house: null,
  postalCode: null,
}

const ADDRESS_FIELD_MESSAGES = {
  TOO_LONG: `Use up to ${ADDRESS_MAX_LENGTH} characters.`,
}

export const ADDRESS_MESSAGES: FieldMessages = Object.fromEntries(
  ADDRESS_FIELDS.map((field) => [field, ADDRESS_FIELD_MESSAGES]),
)
