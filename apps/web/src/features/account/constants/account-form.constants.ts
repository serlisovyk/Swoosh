import {
  EMAIL_MESSAGES,
  NAME_MESSAGES,
  PHONE_MESSAGES,
  type FieldMessages,
} from '@/shared/forms'

export const PROFILE_MESSAGES: FieldMessages = {
  name: NAME_MESSAGES,
  phone: PHONE_MESSAGES,
}

export const EMAIL_CHANGE_MESSAGES: FieldMessages = {
  email: {
    ...EMAIL_MESSAGES,
    INVALID: 'Enter a correct email that is not your present one.',
  },
  currentPassword: {
    REQUIRED: 'Enter your current password.',
    INVALID: 'The current password is wrong.',
  },
}
