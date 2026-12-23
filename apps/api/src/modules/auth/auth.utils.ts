import { createHash, randomBytes } from 'node:crypto'
import type { ServerResponse } from 'node:http'
import {
  SESSION_COOKIE_NAME,
  SESSION_LIFETIME_SECONDS,
  SESSION_TOKEN_BYTES,
} from './auth.constants'

export function createSessionToken(): string {
  return randomBytes(SESSION_TOKEN_BYTES).toString('base64url')
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function readSessionToken(header = ''): string | undefined {
  const prefix = `${SESSION_COOKIE_NAME}=`

  const cookie = header.split('; ').find((part) => part.startsWith(prefix))

  return cookie?.slice(prefix.length)
}

export function setSessionCookie(
  response: ServerResponse,
  token: string,
  isSecure: boolean,
): void {
  const cookie = [
    `${SESSION_COOKIE_NAME}=${token}`,
    `Max-Age=${SESSION_LIFETIME_SECONDS}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
  ]

  if (isSecure) cookie.push('Secure')

  response.appendHeader('Set-Cookie', cookie.join('; '))
}
