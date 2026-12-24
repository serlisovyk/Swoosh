import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { beforeEach, describe, expect, test } from '@jest/globals'
import {
  clearSessionCookie,
  setSessionCookie,
} from '@/modules/identity/auth/auth.utils'

describe('the session cookie in production', () => {
  let response: ServerResponse

  beforeEach(() => {
    response = new ServerResponse(new IncomingMessage(new Socket()))
  })

  test('is set for HTTPS only', () => {
    setSessionCookie(response, 'a-token', true)

    expect(response.getHeader('Set-Cookie')).toBe(
      'swoosh_session=a-token; Max-Age=2592000; Path=/; HttpOnly; SameSite=Lax; Secure',
    )
  })

  test('is removed with the same attributes', () => {
    clearSessionCookie(response, true)

    expect(response.getHeader('Set-Cookie')).toBe(
      'swoosh_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax; Secure',
    )
  })
})
