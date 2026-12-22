import type { INestApplication, NestApplicationOptions } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { getConfigService, getEnv } from './common/config/index.js'
import { setupApp } from './shared/setup/index.js'

export async function createApp(
  options: NestApplicationOptions = {},
): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, options)

  const { isProduction, webUrl, adminUrl } = getEnv(
    getConfigService(app),
    'app',
  )

  setupApp(app, { allowedOrigins: [webUrl, adminUrl], isProduction })

  return app
}
