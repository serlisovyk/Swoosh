import {
  checkRepeatedPassword,
  FIELD_TYPE,
  REPEAT_PASSWORD_MESSAGES,
  type FormItem,
} from '@swoosh/forms'
import type { NewPasswordValues } from '../types'

export const LINK_TOKEN_PARAMETER = 'token'

export const DEAD_INVITATION_MESSAGE =
  'The link no longer works. Ask the administrator for a new one.'

export const NEW_PASSWORD_FIELDS: FormItem<NewPasswordValues>[] = [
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
