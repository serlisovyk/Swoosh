import type { INestApplication, NestApplicationOptions } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { getConfigService, getEnv } from '@/common/config'
import { setupApp, setupLogger } from '@/shared/setup'
import { AppModule } from './app.module'

export async function createApp(
  options: NestApplicationOptions = {},
): Promise<INestApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    rawBody: true,
    ...options,
  })

  const {
    isDevelopment,
    isProduction,
    logLevel,
    webUrl,
    adminUrl,
    trustedProxies,
  } = getEnv(getConfigService(app), 'app')

  setupLogger(app, { level: logLevel, isDevelopment })

  setupApp(app, {
    allowedOrigins: [webUrl, adminUrl],
    isProduction,
    trustedProxies,
  })

  return app
}
