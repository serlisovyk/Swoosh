import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { ADDRESS_MAX_LENGTH } from '@swoosh/shared'
import type { AddressInput } from '@/shared/graphql/generated'
import { checkAddressField } from '../validation'
import type { AddressField } from '../types'
import styles from '../styles/address-fields.module.css'

const ADDRESS_FIELD_RULES = {
  check: checkAddressField,
  messages: { TOO_LONG: `Use up to ${ADDRESS_MAX_LENGTH} characters.` },
}

export const ADDRESS_FIELD_NAMES = [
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

export const ADDRESS_FIELDS: AddressField[] = [
  {
    ...ADDRESS_FIELD_RULES,
    type: FIELD_TYPE.TEXT,
    name: 'company',
    label: 'Company',
    autoComplete: 'organization',
    placeholder: 'Enter the name of your company',
    className: styles.wide,
  },
  {
    ...ADDRESS_FIELD_RULES,
    type: FIELD_TYPE.TEXT,
    name: 'region',
    label: 'Region',
    autoComplete: 'address-level1',
    placeholder: 'Region',
  },
  {
    ...ADDRESS_FIELD_RULES,
    type: FIELD_TYPE.TEXT,
    name: 'city',
    label: 'City',
    autoComplete: 'address-level2',
    placeholder: 'Enter your city',
  },
  {
    ...ADDRESS_FIELD_RULES,
    type: FIELD_TYPE.TEXT,
    name: 'street',
    label: 'Street',
    autoComplete: 'address-line1',
    placeholder: 'Enter your street',
    className: styles.wide,
  },
  {
    ...ADDRESS_FIELD_RULES,
    type: FIELD_TYPE.TEXT,
    name: 'postalCode',
    label: 'Postal code',
    autoComplete: 'postal-code',
    placeholder: 'Enter your postal code',
  },
  {
    ...ADDRESS_FIELD_RULES,
    type: FIELD_TYPE.TEXT,
    name: 'house',
    label: 'House, apartment',
    autoComplete: 'address-line2',
    placeholder: 'For example 37/2',
  },
]

export const ADDRESS_FORM_FIELDS: FormItem<AddressInput>[] = [
  {
    type: FIELD_TYPE.GROUP,
    key: 'address',
    className: styles.fields,
    fields: ADDRESS_FIELDS,
  },
]
