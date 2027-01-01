import type { ServerResponse } from 'node:http'
import { readCookie, toSeconds, writeCookie } from '@/shared/utils'
import { SESSION_COOKIE_NAME, SESSION_LIFETIME_MS } from './auth.constants'

export function readSessionToken(header?: string): string | undefined {
  return readCookie(SESSION_COOKIE_NAME, header)
}

export function setSessionCookie(
  response: ServerResponse,
  token: string,
  isSecure: boolean,
): void {
  writeCookie(
    response,
    SESSION_COOKIE_NAME,
    token,
    toSeconds(SESSION_LIFETIME_MS),
    isSecure,
  )
}

export function clearSessionCookie(
  response: ServerResponse,
  isSecure: boolean,
): void {
  writeCookie(response, SESSION_COOKIE_NAME, '', 0, isSecure)
}
