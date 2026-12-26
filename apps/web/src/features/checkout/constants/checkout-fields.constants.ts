import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { MESSAGE_MAX_LENGTH, NAME_PART_MAX_LENGTH } from '@swoosh/shared'
import { ADDRESS_FIELDS } from '@/features/account'
import { checkMessage, CONSENT_FIELD, NAME_MESSAGES } from '@/shared/forms'
import { DeliveryMethod } from '@/shared/graphql/generated'
import { checkNamePart } from '../validation'
import type { CheckoutValues, DeliveryChoice } from '../types'
import {
  ADDRESS_REQUIRED_MESSAGES,
  PAYMENT_CHOICES,
} from './checkout.constants'
import styles from '../styles/checkout-form.module.css'

function isByCourier({ deliveryMethod }: DeliveryChoice) {
  return deliveryMethod === DeliveryMethod.COURIER
}

export const NAME_FIELDS: FormItem<CheckoutValues>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'firstName',
    label: 'First name',
    autoComplete: 'given-name',
    placeholder: 'Your first name',
    required: true,
    check: checkNamePart,
    messages: {
      ...NAME_MESSAGES,
      REQUIRED: 'Enter your first name.',
      TOO_LONG: `A first name has up to ${NAME_PART_MAX_LENGTH} characters.`,
    },
  },
  {
    type: FIELD_TYPE.TEXT,
    name: 'lastName',
    label: 'Last name',
    autoComplete: 'family-name',
    placeholder: 'Your last name',
    required: true,
    check: checkNamePart,
    messages: {
      ...NAME_MESSAGES,
      REQUIRED: 'Enter your last name.',
      TOO_LONG: `A last name has up to ${NAME_PART_MAX_LENGTH} characters.`,
    },
  },
]

export const COURIER_ADDRESS_FIELDS: FormItem<CheckoutValues>[] =
  ADDRESS_FIELDS.map((field) => ({
    ...field,
    name: `address.${field.name}` as const,
    required: field.name !== 'company',
    messages: {
      ...field.messages,
      REQUIRED: ADDRESS_REQUIRED_MESSAGES[field.name],
    },
    visibleWhen: isByCourier,
  }))

export const SAVE_ADDRESS_FIELD: FormItem<CheckoutValues> = {
  type: FIELD_TYPE.CHECKBOX,
  name: 'saveAddress',
  label: 'Save this address to my account',
  className: styles.wide,
  visibleWhen: isByCourier,
}

export const CONTACT_FIELDS: FormItem<CheckoutValues>[] = [
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'Email',
    autoComplete: 'email',
    placeholder: 'Your email address',
    required: true,
  },
  {
    type: FIELD_TYPE.PHONE,
    name: 'phone',
    label: 'Phone',
    placeholder: 'Digits only',
    required: true,
    messages: { REQUIRED: 'Enter your phone number.' },
  },
]

export const ACCOUNT_GROUP: FormItem<CheckoutValues> = {
  type: FIELD_TYPE.GROUP,
  key: 'account',
  className: styles.account,
  fields: [
    {
      type: FIELD_TYPE.CHECKBOX,
      name: 'createAccount',
      label: 'Create an account',
    },
    {
      type: FIELD_TYPE.PASSWORD,
      name: 'password',
      label: 'Password',
      autoComplete: 'new-password',
      placeholder: 'Come up with a password',
      required: true,
      visibleWhen: ({ createAccount }) => Boolean(createAccount),
    },
  ],
}

export const COMMENT_FIELD: FormItem<CheckoutValues> = {
  type: FIELD_TYPE.TEXTAREA,
  name: 'comment',
  label: 'Order comment',
  placeholder: 'Your comment',
  check: checkMessage,
  messages: {
    TOO_LONG: `A comment has up to ${MESSAGE_MAX_LENGTH} characters.`,
  },
}

export const SHOP_FIELD = {
  type: FIELD_TYPE.RADIO,
  name: 'shopId',
  label: 'Shop',
  isLabelHidden: true,
  messages: {
    REQUIRED: 'Choose a shop.',
    INVALID: 'This shop cannot be chosen. Choose another one.',
  },
} as const

export const PAYMENT_FIELD: FormItem<CheckoutValues> = {
  type: FIELD_TYPE.RADIO,
  name: 'paymentMethod',
  label: 'Payment:',
  options: PAYMENT_CHOICES,
}

export const ORDER_CONSENT_FIELD: FormItem<CheckoutValues> = {
  ...CONSENT_FIELD,
  messages: {
    REQUIRED: 'Agree to the processing of your data to place the order.',
  },
}
