import { SHOP_NAME } from '@swoosh/shared'

export const WELCOME_SUBJECT = `Добро пожаловать в ${SHOP_NAME}`

export const EMAIL_JOB = 'send-email'

export const EMAIL_RETRY = { retryLimit: 20, retryDelayMax: 3600 }

export const EMAIL_OUTBOX_DIRECTORY = '.emails'
