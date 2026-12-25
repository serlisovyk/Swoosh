import { seconds } from '@/shared/utils'

export const CAPTCHA_TOKEN_HEADER = 'cf-turnstile-token'

export const SITEVERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export const SITEVERIFY_TIMEOUT_MS = seconds(5)

export const CAPTCHA_FAILED_MESSAGE = 'Captcha check failed'
