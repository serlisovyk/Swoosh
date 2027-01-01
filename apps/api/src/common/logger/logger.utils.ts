import { randomUUID } from 'node:crypto'
import type { LogLevel } from '@nestjs/common'
import { DrizzleQueryError } from 'drizzle-orm'
import type { LogThreshold } from '@/common/config'
import {
  MIN_CLIENT_ERROR_STATUS,
  MIN_SERVER_ERROR_STATUS,
} from '@/shared/constants'
import { REQUEST_LEVEL, UUID_PATTERN } from './logger.constants'
import type { RequestLevel } from './logger.types'

export function toLogLevels(threshold: LogThreshold): LogLevel[] {
  if (threshold === 'silent') return []

  return [threshold]
}

export function toRequestId(sent: string | string[] | undefined): string {
  if (typeof sent === 'string' && UUID_PATTERN.test(sent)) return sent

  return randomUUID()
}

export function toLoggedPath(url: string): string {
  const [path = ''] = url.split('?')

  return path
}

export function toRequestLevel(statusCode: number): RequestLevel {
  if (statusCode >= MIN_SERVER_ERROR_STATUS) return REQUEST_LEVEL.ERROR

  if (statusCode >= MIN_CLIENT_ERROR_STATUS) return REQUEST_LEVEL.WARN

  return REQUEST_LEVEL.LOG
}

function toLoggedMessage(error: Error): string {
  if (error instanceof DrizzleQueryError) return `Failed query: ${error.query}`

  return error.message
}

export function toLoggedError(value: unknown, seen = new Set()): unknown {
  if (!(value instanceof Error)) return value

  if (seen.has(value)) return '[Circular]'

  seen.add(value)

  const { name, stack, cause } = value

  const message = toLoggedMessage(value)
  const loggedCause = cause ? { cause: toLoggedError(cause, seen) } : {}

  const error = new Error(message, loggedCause)

  Object.defineProperty(error, 'name', { value: name, configurable: true })

  error.stack = stack?.replace(value.message, () => message)

  return error
}
