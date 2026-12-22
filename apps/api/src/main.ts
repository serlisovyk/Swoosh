import { NestFactory } from '@nestjs/core'
import { API_PORT } from './app.constants.js'
import { AppModule } from './app.module.js'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule)

  await app.listen(API_PORT)
}

void bootstrap()
