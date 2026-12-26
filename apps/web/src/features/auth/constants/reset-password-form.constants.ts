import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { checkRepeatedPassword, REPEAT_PASSWORD_MESSAGES } from '@/shared/forms'
import type { NewPasswordValues } from '../types'

export const RESET_PASSWORD_FIELDS: FormItem<NewPasswordValues>[] = [
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'New password',
    autoComplete: 'new-password',
    placeholder: 'Come up with a password',
    required: true,
  },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'repeatPassword',
    label: 'New password again',
    autoComplete: 'new-password',
    placeholder: 'Repeat the password',
    required: true,
    isAnyLength: true,
    check: checkRepeatedPassword,
    messages: REPEAT_PASSWORD_MESSAGES,
  },
]
