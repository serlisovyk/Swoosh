import { SHOP_NAME } from '@swoosh/shared'
import { toSeconds, hours } from '@/shared/utils'

export const WELCOME_SUBJECT = `Welcome to ${SHOP_NAME}`

export const PASSWORD_RESET_SUBJECT = `Password reset at ${SHOP_NAME}`

export const EMAIL_CHANGE_SUBJECT = `Confirm your new email at ${SHOP_NAME}`

export const EMAIL_CHANGED_SUBJECT = `Your email was changed at ${SHOP_NAME}`

export const CONTACT_REQUEST_SUBJECT = `New contact request at ${SHOP_NAME}`

export const INDIVIDUAL_ORDER_SUBJECT = `New individual order request at ${SHOP_NAME}`

export const STAFF_INVITATION_SUBJECT = `Your invitation to ${SHOP_NAME}`

export const ORDER_PATH = '/order'

export const PASSWORD_RESET_PATH = '/reset-password'

export const EMAIL_CONFIRMATION_PATH = '/confirm-email'

export const EMAIL_CHANGE_PATH = '/confirm-email-change'

export const STAFF_INVITATION_PATH = '/accept-invitation'

export const EMAIL_JOB = 'send-email'

export const PAYMENT_LETTER = { PAID: 'PAID', REFUNDED: 'REFUNDED' } as const

export const PAYMENT_LETTER_SUBJECTS = {
  [PAYMENT_LETTER.PAID]: 'payment received',
  [PAYMENT_LETTER.REFUNDED]: 'money returned',
}

export const EMAIL_RETRY = {
  retryLimit: 20,
  retryDelayMax: toSeconds(hours(1)),
}

export const STAFF_ROLE_WORDS = {
  MANAGER: 'a manager',
  ADMIN: 'an administrator',
}

export const ORDER_ACCOUNT = { CREATED: 'CREATED', TAKEN: 'TAKEN' } as const

export const ORDER_ACCOUNT_SENTENCES = {
  [ORDER_ACCOUNT.CREATED]:
    'We created your account: sign in with the password from your order.',
  [ORDER_ACCOUNT.TAKEN]:
    'This email already has an account: sign in or reset the password.',
}
