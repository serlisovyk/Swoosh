import {
  checkRepeatedPassword,
  FIELD_TYPE,
  REPEAT_PASSWORD_MESSAGES,
  type FormItem,
} from '@swoosh/forms'
import { checkName, NAME_MESSAGES } from '@/shared/forms'
import type {
  DeleteAccountInput,
  RequestEmailChangeInput,
} from '@/shared/graphql/generated'
import type { PasswordChangeValues, ProfileValues } from '../types'

export const LAST_ADMIN_MESSAGE =
  'You are the only administrator, so this account cannot be deleted.'

const CURRENT_PASSWORD_FIELD = {
  type: FIELD_TYPE.PASSWORD,
  name: 'currentPassword',
  label: 'Current password',
  autoComplete: 'current-password',
  required: true,
  isAnyLength: true,
  messages: {
    REQUIRED: 'Enter your current password.',
    INVALID: 'The current password is wrong.',
  },
} as const

export const PROFILE_FIELDS: FormItem<ProfileValues>[] = [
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
]

export const EMAIL_CHANGE_FIELDS: FormItem<RequestEmailChangeInput>[] = [
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'New email',
    autoComplete: 'email',
    placeholder: 'Enter your new email',
    required: true,
    messages: {
      INVALID: 'Enter a correct email that is not your present one.',
    },
  },
  { ...CURRENT_PASSWORD_FIELD, placeholder: 'Enter your password' },
]

export const DELETE_ACCOUNT_FIELDS: FormItem<DeleteAccountInput>[] = [
  { ...CURRENT_PASSWORD_FIELD, placeholder: 'Enter your password' },
]

export const PASSWORD_CHANGE_FIELDS: FormItem<PasswordChangeValues>[] = [
  { ...CURRENT_PASSWORD_FIELD, placeholder: 'Enter your current password' },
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
    placeholder: 'Repeat the new password',
    required: true,
    isAnyLength: true,
    check: checkRepeatedPassword,
    messages: REPEAT_PASSWORD_MESSAGES,
  },
]
