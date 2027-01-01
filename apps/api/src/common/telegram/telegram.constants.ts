import { minutes } from '@/shared/utils'

export const REGISTRATION_MESSAGE = '👤 New user registered'

export const ACCOUNT_CREATED_LINE = 'Account created with the order'

export const CONTACT_REQUEST_MESSAGE = '✉️ New question from the contact form'

export const INDIVIDUAL_ORDER_MESSAGE = '👟 New individual order request'

export const TELEGRAM_JOB = 'send-telegram-message'

export const NO_ANSWER_MESSAGE = 'Telegram did not answer'

export const POLLING_RETRY_MS = minutes(1)

export const TELEGRAM_COMMANDS = [
  {
    command: 'today',
    description: 'Orders, total and registrations of today (UTC)',
  },
  {
    command: 'pending',
    description: 'Reviews and individual orders that wait',
  },
  { command: 'help', description: 'The list of commands' },
]
