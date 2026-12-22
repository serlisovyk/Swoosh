import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { API_PORT } from './app.constants.js'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule)

  await app.listen(API_PORT)
}

void bootstrap()
