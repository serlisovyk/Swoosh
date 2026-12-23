import type { ServerResponse } from 'node:http'
import { readCookie, writeCookie } from '@/shared/utils'
import { SESSION_COOKIE_NAME, SESSION_LIFETIME_SECONDS } from './auth.constants'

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
    SESSION_LIFETIME_SECONDS,
    isSecure,
  )
}

export function clearSessionCookie(
  response: ServerResponse,
  isSecure: boolean,
): void {
  writeCookie(response, SESSION_COOKIE_NAME, '', 0, isSecure)
}
