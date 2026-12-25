import { refusal } from './answers.utils'

export const EMAIL = 'buyer@example.com'

export const OLD_PASSWORD = 'old-secret'

export const NEW_PASSWORD = 'new-secret'

export const TOKEN = 'a-token-of-the-letter'

export const REQUEST = `mutation ($input: RequestPasswordResetInput!) {
  requestPasswordReset(input: $input)
}`

export const RESET = `mutation ($input: ResetPasswordInput!) {
  resetPassword(input: $input)
}`

export const RESET_DONE = { data: { resetPassword: true } }

export const BAD_TOKEN = refusal('VALIDATION_FAILED', { token: 'INVALID' })
