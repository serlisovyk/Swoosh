import type { INestApplication } from '@nestjs/common'
import helmet from 'helmet'
import type { SetupOptions } from '../types/index.js'

export function setupApp(
  app: INestApplication,
  { allowedOrigins, isProduction }: SetupOptions,
): void {
  app.use(helmet({ strictTransportSecurity: isProduction }))

  app.enableCors({ origin: allowedOrigins, credentials: true })

  app.enableShutdownHooks()
}
