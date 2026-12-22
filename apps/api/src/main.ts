import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { getConfigService, getEnv } from './common/config/index.js'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule)

  await app.listen(getEnv(getConfigService(app), 'app.port'))
}

void bootstrap()
