import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { EMAIL_MAX_LENGTH, SHOP_PHONE_MAX_LENGTH } from '@swoosh/shared'
import type { ShopContactsInput } from '@/shared/graphql/generated'
import { checkShopEmail, checkShopPhone } from '../validation'

export const CONTACTS_FIELDS: FormItem<ShopContactsInput>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'phone',
    label: 'Phone',
    autoComplete: 'off',
    required: true,
    check: checkShopPhone,
    messages: {
      REQUIRED: 'Enter a phone.',
      INVALID: 'Use digits, spaces, +, -, ( and ).',
      TOO_LONG: `A phone has up to ${SHOP_PHONE_MAX_LENGTH} characters.`,
    },
  },
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'Email',
    autoComplete: 'off',
    required: true,
    check: checkShopEmail,
    messages: {
      REQUIRED: 'Enter an email.',
      INVALID: 'Enter an email like name@example.com.',
      TOO_LONG: `An email has up to ${EMAIL_MAX_LENGTH} characters.`,
    },
  },
]
