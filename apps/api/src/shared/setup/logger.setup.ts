import type { INestApplication } from '@nestjs/common'
import {
  AppLogger,
  logRequest,
  type LoggerOptions,
} from '../../common/logger/index.js'

export function setupLogger(
  app: INestApplication,
  options: LoggerOptions,
): void {
  app.useLogger(new AppLogger(options))

  app.use(logRequest)
}
