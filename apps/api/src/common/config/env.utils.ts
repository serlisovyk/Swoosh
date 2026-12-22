import { PORT_PATTERN, URL_PROTOCOLS } from './config.constants.js'

export function toPort(value: unknown): number {
  if (typeof value !== 'string' || !PORT_PATTERN.test(value)) return Number.NaN

  return Number(value)
}

export function toOrigin(value: unknown): string | null {
  if (typeof value !== 'string' || !URL.canParse(value)) return null

  const { protocol, origin } = new URL(value)

  return URL_PROTOCOLS.includes(protocol) ? origin : null
}
