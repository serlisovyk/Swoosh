import type { INestApplication } from '@nestjs/common'
import helmet from 'helmet'
import { REQUEST_ID_HEADER } from '../constants/index.js'
import type { SetupOptions } from '../types/index.js'

export function setupApp(
  app: INestApplication,
  { allowedOrigins, isProduction }: SetupOptions,
): void {
  app.use(
    helmet({
      contentSecurityPolicy: isProduction,
      strictTransportSecurity: isProduction,
    }),
  )

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    exposedHeaders: [REQUEST_ID_HEADER],
  })

  app.enableShutdownHooks()
}
