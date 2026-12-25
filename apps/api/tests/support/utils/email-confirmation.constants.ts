import { refusal } from './answers.utils'

export const EMAIL = 'buyer@example.com'

export const PASSWORD = 'old-secret'

export const TOKEN = 'a-token-of-the-letter'

export const CONFIRM = `mutation ($input: ConfirmEmailInput!) {
  confirmEmail(input: $input)
}`

export const ME = '{ me { email emailConfirmedAt } }'

export const REQUEST = 'mutation { requestEmailConfirmation }'

export const CONFIRMED = { data: { confirmEmail: true } }

export const BAD_TOKEN = refusal('VALIDATION_FAILED', { token: 'INVALID' })
