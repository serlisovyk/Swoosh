import { readOrigin, readVariable } from '@swoosh/shared'
import type { Env } from '../types'

export function readEnv(): Env {
  const apiUrl = readOrigin('VITE_API_URL', import.meta.env.VITE_API_URL)
  const webUrl = readOrigin('VITE_WEB_URL', import.meta.env.VITE_WEB_URL)

  const turnstileSiteKey = readVariable(
    'VITE_TURNSTILE_SITE_KEY',
    import.meta.env.VITE_TURNSTILE_SITE_KEY,
  )

  return { apiUrl, webUrl, turnstileSiteKey }
}
