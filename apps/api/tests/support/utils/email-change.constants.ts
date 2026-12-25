import { refusal } from './answers.utils'

export const EMAIL = 'buyer@example.com'

export const NEW_EMAIL = 'jane@example.com'

export const OTHER_EMAIL = 'stranger@example.com'

export const THIRD_EMAIL = 'john@example.com'

export const PASSWORD = 'old-secret'

export const INPUT = { email: NEW_EMAIL, currentPassword: PASSWORD }

export const REQUEST = `mutation ($input: RequestEmailChangeInput!) {
  requestEmailChange(input: $input)
}`

export const CONFIRM = `mutation ($input: ConfirmEmailChangeInput!) {
  confirmEmailChange(input: $input)
}`

export const ME = '{ me { email emailConfirmedAt } }'

export const CONFIRMED = { data: { confirmEmailChange: true } }

export const UNAUTHORIZED = refusal('UNAUTHORIZED')

export const BAD_TOKEN = refusal('VALIDATION_FAILED', { token: 'INVALID' })
