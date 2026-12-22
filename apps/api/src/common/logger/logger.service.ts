import { ConsoleLogger, type LogLevel } from '@nestjs/common'
import { requestIdStorage } from './logger.storage.js'
import { toLoggedError, toLogLevels } from './logger.utils.js'
import { REDACTED_KEYS } from './logger.constants.js'
import type { LoggerOptions } from './logger.types.js'

export class AppLogger extends ConsoleLogger {
  constructor({ level, isDevelopment }: LoggerOptions) {
    super({
      logLevels: toLogLevels(level),
      json: !isDevelopment,
      flattenParams: true,
      redact: REDACTED_KEYS,
    })
  }

  protected override printMessages(
    messages: unknown[],
    context?: string,
    logLevel?: LogLevel,
    writeStreamType?: 'stdout' | 'stderr',
    errorStack?: unknown,
    params?: Record<string, unknown>,
  ): void {
    const requestId = requestIdStorage.getStore()
    const entries = Object.entries({
      ...params,
      ...(requestId && { requestId }),
    })

    const loggedParams = Object.fromEntries(
      entries.map(([key, value]) => [key, toLoggedError(value)]),
    )

    super.printMessages(
      messages.map((message) => toLoggedError(message)),
      context,
      logLevel,
      writeStreamType,
      errorStack,
      entries.length > 0 ? loggedParams : undefined,
    )
  }
}
