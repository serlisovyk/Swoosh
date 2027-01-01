import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import {
  NAME_MAX_LENGTH,
  OPENING_HOURS_MAX_LENGTH,
  SHOP_ADDRESS_MAX_LENGTH,
} from '@swoosh/shared'
import type { PickupShopInput } from '@/shared/graphql/generated'
import { checkName } from '@/shared/validation'
import { checkOpeningHours, checkShopAddress } from '../validation'

export const NEW_SHOP: PickupShopInput = {
  name: '',
  address: '',
  openingHours: '',
}

export const SHOP_FIELDS: FormItem<PickupShopInput>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'name',
    label: 'Name',
    autoComplete: 'off',
    required: true,
    check: checkName,
    messages: {
      REQUIRED: 'Enter a name.',
      TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
      TAKEN: 'A shop with this name already exists.',
    },
  },
  {
    type: FIELD_TYPE.TEXT,
    name: 'address',
    label: 'Address',
    autoComplete: 'off',
    required: true,
    check: checkShopAddress,
    messages: {
      REQUIRED: 'Enter an address.',
      TOO_LONG: `An address has up to ${SHOP_ADDRESS_MAX_LENGTH} characters.`,
    },
  },
  {
    type: FIELD_TYPE.TEXT,
    name: 'openingHours',
    label: 'Opening hours',
    autoComplete: 'off',
    required: true,
    hint: 'One line, for example: Daily from 10 AM to 10 PM.',
    check: checkOpeningHours,
    messages: {
      REQUIRED: 'Enter the opening hours.',
      TOO_LONG: `The opening hours have up to ${OPENING_HOURS_MAX_LENGTH} characters.`,
    },
  },
]
