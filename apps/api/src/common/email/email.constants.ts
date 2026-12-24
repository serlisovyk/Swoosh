import { SHOP_NAME } from '@swoosh/shared'

export const WELCOME_SUBJECT = `Добро пожаловать в ${SHOP_NAME}`

export const PASSWORD_RESET_SUBJECT = `Сброс пароля в ${SHOP_NAME}`

export const CONTACT_REQUEST_SUBJECT = `Новое обращение в ${SHOP_NAME}`

export const INDIVIDUAL_ORDER_SUBJECT = `Новая заявка на индивидуальный заказ в ${SHOP_NAME}`

export const ORDER_PATH = '/order'

export const PASSWORD_RESET_PATH = '/reset-password'

export const EMAIL_CONFIRMATION_PATH = '/confirm-email'

export const EMAIL_JOB = 'send-email'

export const EMAIL_RETRY = { retryLimit: 20, retryDelayMax: 3600 }

export const EMAIL_FILES_DIRECTORY = '.emails'

export const ORDER_ACCOUNT = { CREATED: 'CREATED', TAKEN: 'TAKEN' } as const

export const ORDER_ACCOUNT_SENTENCES = {
  [ORDER_ACCOUNT.CREATED]: 'Аккаунт создан, войдите с паролем из заказа.',
  [ORDER_ACCOUNT.TAKEN]:
    'На эту почту уже есть аккаунт: войдите или сбросьте пароль.',
}
