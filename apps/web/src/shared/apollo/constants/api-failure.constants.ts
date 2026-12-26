import { ERROR_CODE } from '@swoosh/shared'

export const API_FAILURE_CODE = {
  ...ERROR_CODE,
  UNAVAILABLE: 'UNAVAILABLE',
} as const

export const API_FAILURE_MESSAGES: Partial<Record<string, string>> = {
  [API_FAILURE_CODE.FORBIDDEN]: 'You do not have access to this.',
  [API_FAILURE_CODE.UNAUTHORIZED]: 'Sign in to continue.',
  [API_FAILURE_CODE.NOT_FOUND]: 'We could not find this.',
  [API_FAILURE_CODE.CAPTCHA_FAILED]:
    'The check that you are not a robot failed. Try again.',
  [API_FAILURE_CODE.TOO_MANY_REQUESTS]:
    'Too many requests. Try again a little later.',
  [API_FAILURE_CODE.UNAVAILABLE]:
    'The shop cannot be reached. Check the connection and retry.',
}

export const DEFAULT_API_FAILURE_MESSAGE = 'Something went wrong. Try again.'
