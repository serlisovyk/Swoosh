import type { NestExpressApplication } from '@nestjs/platform-express'
import helmet from 'helmet'
import { REQUEST_ID_HEADER } from '@/shared/constants'
import type { SetupOptions } from '@/shared/types'

export function setupApp(
  app: NestExpressApplication,
  { allowedOrigins, isProduction, trustedProxies }: SetupOptions,
): void {
  app.set('trust proxy', trustedProxies)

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

  app.enableShutdownHooks([], { useProcessExit: true })
}
