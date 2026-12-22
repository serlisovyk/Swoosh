import {
  DATABASE_PROTOCOLS,
  PORT_PATTERN,
  URL_PROTOCOLS,
} from './config.constants.js'

export function toPort(value: unknown): number {
  if (typeof value !== 'string' || !PORT_PATTERN.test(value)) return Number.NaN

  return Number(value)
}

export function toOrigin(value: unknown): string | undefined {
  if (typeof value !== 'string' || !URL.canParse(value)) return

  const { protocol, origin } = new URL(value)

  if (!URL_PROTOCOLS.includes(protocol)) return

  return origin
}

export function toDatabaseUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !URL.canParse(value)) return

  const { protocol } = new URL(value)

  if (!DATABASE_PROTOCOLS.includes(protocol)) return

  return value
}
