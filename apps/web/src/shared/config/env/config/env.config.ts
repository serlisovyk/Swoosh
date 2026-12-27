import { readOrigin, readVariable } from '@swoosh/shared'
import { readHeaderValue } from '../utils'

export function readPublicEnv() {
  return {
    apiUrl: readOrigin('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL),
    turnstileSiteKey: readVariable(
      'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    ),
  }
}

export function readServerEnv() {
  return {
    apiUrl: readOrigin('API_URL', process.env.API_URL),
    webServerSecret: readHeaderValue(
      'WEB_SERVER_SECRET',
      process.env.WEB_SERVER_SECRET,
    ),
  }
}

export function readSiteEnv() {
  return { webUrl: readOrigin('WEB_URL', process.env.WEB_URL) }
}
