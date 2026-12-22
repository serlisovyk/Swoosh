import { Module } from '@nestjs/common'
import { AppController } from './app.controller.js'
import { ConfigModule } from './common/config/index.js'
import { DatabaseModule } from './common/database/index.js'

@Module({
  imports: [ConfigModule, DatabaseModule],
  controllers: [AppController],
})
export class AppModule {}
