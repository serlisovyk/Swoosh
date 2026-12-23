import type { ServerResponse } from 'node:http'

export function readCookie(name: string, header = ''): string | undefined {
  const prefix = `${name}=`

  const cookie = header.split('; ').find((part) => part.startsWith(prefix))

  return cookie?.slice(prefix.length)
}

export function writeCookie(
  response: ServerResponse,
  name: string,
  value: string,
  maxAgeSeconds: number,
  isSecure: boolean,
): void {
  const cookie = [
    `${name}=${value}`,
    `Max-Age=${maxAgeSeconds}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
  ]

  if (isSecure) cookie.push('Secure')

  response.appendHeader('Set-Cookie', cookie.join('; '))
}
