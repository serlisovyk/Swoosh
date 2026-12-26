import {
  EMAIL_MESSAGES,
  NAME_MESSAGES,
  PASSWORD_MESSAGES,
  PHONE_MESSAGES,
  REPEAT_PASSWORD_MESSAGES,
  type FieldMessages,
} from '@/shared/forms'

export const PROFILE_MESSAGES: FieldMessages = {
  name: NAME_MESSAGES,
  phone: PHONE_MESSAGES,
}

const CURRENT_PASSWORD_MESSAGES = {
  REQUIRED: 'Enter your current password.',
  INVALID: 'The current password is wrong.',
}

export const EMAIL_CHANGE_MESSAGES: FieldMessages = {
  email: {
    ...EMAIL_MESSAGES,
    INVALID: 'Enter a correct email that is not your present one.',
  },
  currentPassword: CURRENT_PASSWORD_MESSAGES,
}

export const PASSWORD_CHANGE_MESSAGES: FieldMessages = {
  currentPassword: CURRENT_PASSWORD_MESSAGES,
  password: PASSWORD_MESSAGES,
  repeatPassword: REPEAT_PASSWORD_MESSAGES,
}
