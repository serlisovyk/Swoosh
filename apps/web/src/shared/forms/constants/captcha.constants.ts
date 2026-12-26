import type { TurnstileProps } from '@marsidev/react-turnstile'
import { API_FAILURE_CODE, type ApiFailure } from '@/shared/apollo'

export const CAPTCHA_TOKEN_HEADER = 'cf-turnstile-token'

export const CAPTCHA_OPTIONS: TurnstileProps['options'] = {
  language: 'en',
  size: 'flexible',
  theme: 'light',
  responseField: false,
}

export const CAPTCHA_PENDING_FAILURE: ApiFailure = {
  code: API_FAILURE_CODE.CAPTCHA_FAILED,
  message:
    'The check that you are not a robot has not passed yet. Wait a moment or reload the page.',
}
