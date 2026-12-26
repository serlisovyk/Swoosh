import { Global, Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { TelegrafModule } from 'nestjs-telegraf'
import { getEnv, type AppEnv } from '@/common/config'
import { TelegramPollingService } from './telegram-polling.service'
import { TelegramService } from './telegram.service'
import { getTelegrafConfig } from './telegram.config'

@Global()
@Module({
  imports: [
    TelegrafModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppEnv, true>) =>
        getTelegrafConfig(getEnv(configService, 'telegram')),
    }),
  ],
  providers: [TelegramService, TelegramPollingService],
  exports: [TelegramService],
})
export class TelegramModule {}
