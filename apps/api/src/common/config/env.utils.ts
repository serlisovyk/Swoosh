import type { ValidationArguments } from 'class-validator'
import {
  BASE_URL_TRAILING_SLASHES_PATTERN,
  DATABASE_PROTOCOLS,
  NODE_ENV,
  WHOLE_NUMBER_PATTERN,
  URL_PROTOCOLS,
} from './config.constants'
import type { StripeSettings, TelegramSettings } from './config.types'

export function isAnotherBucket(
  value: unknown,
  { object }: ValidationArguments,
): boolean {
  return !('S3_BUCKET' in object) || object.S3_BUCKET !== value
}

export function isStripeNeeded({
  NODE_ENV: nodeEnv,
  STRIPE_SECRET_KEY: secretKey,
  STRIPE_WEBHOOK_SECRET: webhookSecret,
}: StripeSettings): boolean {
  return (
    nodeEnv === NODE_ENV.PRODUCTION ||
    secretKey !== undefined ||
    webhookSecret !== undefined
  )
}

export function isTelegramNeeded({
  TELEGRAM_BOT_TOKEN: botToken,
  TELEGRAM_CHAT_ID: chatId,
}: TelegramSettings): boolean {
  return botToken !== undefined || chatId !== undefined
}

export function toWholeNumber(value: unknown): number {
  if (typeof value !== 'string' || !WHOLE_NUMBER_PATTERN.test(value)) {
    return Number.NaN
  }

  return Number(value)
}

export function toOrigin(value: unknown): string | undefined {
  if (typeof value !== 'string' || !URL.canParse(value)) return

  const { protocol, origin } = new URL(value)

  if (!URL_PROTOCOLS.includes(protocol)) return

  return origin
}

export function toOptionalOrigin(value: unknown): string | undefined {
  if (value === undefined) return

  return toOrigin(value) ?? ''
}

export function toBaseUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !URL.canParse(value)) return

  const { protocol, origin, pathname } = new URL(value)

  if (!URL_PROTOCOLS.includes(protocol)) return

  return `${origin}${pathname}`.replace(BASE_URL_TRAILING_SLASHES_PATTERN, '')
}

export function toDatabaseUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !URL.canParse(value)) return

  const { protocol } = new URL(value)

  if (!DATABASE_PROTOCOLS.includes(protocol)) return

  return value
}
