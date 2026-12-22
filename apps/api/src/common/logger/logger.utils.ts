import { randomUUID } from 'node:crypto'
import type { LogLevel } from '@nestjs/common'
import type { LogThreshold } from '@/common/config'
import {
  MIN_CLIENT_ERROR_STATUS,
  MIN_SERVER_ERROR_STATUS,
} from '@/shared/constants'
import { CIRCULAR_CAUSE, UUID_PATTERN } from './logger.constants'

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

export function toRequestLevel(statusCode: number): 'log' | 'warn' | 'error' {
  if (statusCode >= MIN_SERVER_ERROR_STATUS) return 'error'

  if (statusCode >= MIN_CLIENT_ERROR_STATUS) return 'warn'

  return 'log'
}

export function toLoggedError(value: unknown, seen = new Set()): unknown {
  if (!(value instanceof Error)) return value

  if (seen.has(value)) return CIRCULAR_CAUSE

  seen.add(value)

  const { name, message, stack, cause } = value

  const loggedCause = cause ? { cause: toLoggedError(cause, seen) } : {}

  const error = new Error(message, loggedCause)

  Object.defineProperty(error, 'name', { value: name, configurable: true })

  error.stack = stack

  return error
}
