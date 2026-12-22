import { Module } from '@nestjs/common'
import { AppController } from './app.controller.js'
import { ConfigModule } from './common/config/index.js'

@Module({
  imports: [ConfigModule],
  controllers: [AppController],
})
export class AppModule {}
