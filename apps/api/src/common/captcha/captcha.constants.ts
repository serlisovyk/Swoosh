import { seconds } from '@/shared/utils'

export const SITEVERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export const SITEVERIFY_TIMEOUT_MS = seconds(5)
