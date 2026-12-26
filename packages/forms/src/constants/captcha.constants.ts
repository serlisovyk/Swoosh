import type { TurnstileProps } from '@marsidev/react-turnstile'

export const CAPTCHA_PENDING_MESSAGE =
  'The check that you are not a robot has not passed yet. Wait a moment or reload the page.'

export const CAPTCHA_OPTIONS: TurnstileProps['options'] = {
  language: 'en',
  size: 'flexible',
  theme: 'light',
  responseField: false,
}
