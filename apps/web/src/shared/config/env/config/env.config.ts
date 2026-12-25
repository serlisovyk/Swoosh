import { readHeaderValue, readOrigin } from '../utils'

export function readPublicEnv() {
  return {
    apiUrl: readOrigin('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL),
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
