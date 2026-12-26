import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { InjectBot } from 'nestjs-telegraf'
import { Telegraf } from 'telegraf'
import { getEnv, type AppEnv } from '@/common/config'
import { toFailureReason } from './telegram.utils'
import { POLLING_RETRY_MS, TELEGRAM_COMMANDS } from './telegram.constants'

@Injectable()
export class TelegramPollingService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(TelegramPollingService.name)

  private readonly isConfigured: boolean

  private isStopped = false

  private retryTimer: NodeJS.Timeout | undefined

  constructor(
    configService: ConfigService<AppEnv, true>,
    @InjectBot() private readonly bot: Telegraf,
  ) {
    this.isConfigured = Boolean(getEnv(configService, 'telegram'))

    bot.catch((error) => {
      this.logger.error('A command of the bot failed', toFailureReason(error))
    })
  }

  onApplicationBootstrap(): void {
    if (this.isConfigured) void this.poll()
  }

  onModuleDestroy(): void {
    this.isStopped = true

    clearTimeout(this.retryTimer)
  }

  private async poll(): Promise<void> {
    try {
      await this.bot.telegram.setMyCommands(TELEGRAM_COMMANDS)

      await this.bot.launch(() => this.refuseIfStopped())
    } catch (error) {
      if (this.isStopped) return

      this.logger.error(
        `The bot takes no commands, it tries again in a minute: ${String(toFailureReason(error))}`,
      )

      this.retryTimer = setTimeout(() => void this.poll(), POLLING_RETRY_MS)
    }
  }

  private refuseIfStopped(): void {
    if (this.isStopped) throw new Error('The API is shutting down')
  }
}
