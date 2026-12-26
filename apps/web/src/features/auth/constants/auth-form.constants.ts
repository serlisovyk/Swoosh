import {
  EMAIL_MESSAGES,
  NAME_MESSAGES,
  PASSWORD_MESSAGES,
  PHONE_MESSAGES,
  REPEAT_PASSWORD_MESSAGES,
  type FieldMessages,
} from '@/shared/forms'

export const WRONG_CREDENTIALS_MESSAGE = 'Wrong email or password.'

export const LOGIN_MESSAGES: FieldMessages = {
  email: EMAIL_MESSAGES,
  password: PASSWORD_MESSAGES,
}

export const FORGOT_PASSWORD_MESSAGES: FieldMessages = {
  email: EMAIL_MESSAGES,
}

export const RESET_PASSWORD_MESSAGES: FieldMessages = {
  password: PASSWORD_MESSAGES,
  repeatPassword: REPEAT_PASSWORD_MESSAGES,
}

export const REGISTER_MESSAGES: FieldMessages = {
  ...LOGIN_MESSAGES,
  name: NAME_MESSAGES,
  phone: PHONE_MESSAGES,
  repeatPassword: REPEAT_PASSWORD_MESSAGES,
  consent: {
    REQUIRED: 'Agree to the processing of your data to register.',
  },
}
