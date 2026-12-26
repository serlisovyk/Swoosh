import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import {
  checkName,
  checkRepeatedPassword,
  CONSENT_FIELD,
  NAME_MESSAGES,
  REPEAT_PASSWORD_MESSAGES,
} from '@/shared/forms'
import type { RegisterValues } from '../types'

export const REGISTER_FIELDS: FormItem<RegisterValues>[] = [
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'Email',
    autoComplete: 'username',
    placeholder: 'Enter your email',
    required: true,
  },
  {
    type: FIELD_TYPE.TEXT,
    name: 'name',
    label: 'Name',
    autoComplete: 'name',
    placeholder: 'Your full name',
    check: checkName,
    messages: NAME_MESSAGES,
  },
  {
    type: FIELD_TYPE.PHONE,
    name: 'phone',
    label: 'Phone',
    placeholder: 'Digits only',
  },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'Password',
    autoComplete: 'new-password',
    placeholder: 'Come up with a password',
    required: true,
  },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'repeatPassword',
    label: 'Password again',
    autoComplete: 'new-password',
    placeholder: 'Repeat the password',
    required: true,
    isAnyLength: true,
    check: checkRepeatedPassword,
    messages: REPEAT_PASSWORD_MESSAGES,
  },
  {
    ...CONSENT_FIELD,
    messages: {
      REQUIRED: 'Agree to the processing of your data to register.',
    },
  },
]
