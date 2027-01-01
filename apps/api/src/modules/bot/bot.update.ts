import { SkipThrottle } from '@nestjs/throttler'
import { Command, Help, Start, Update } from 'nestjs-telegraf'
import { Public } from '@/common/access'
import { BOT_COMMAND } from '@/common/telegram'
import { BotService } from './bot.service'
import { HELP_MESSAGE } from './bot.constants'

@Update()
@SkipThrottle()
export class BotUpdate {
  constructor(private readonly botService: BotService) {}

  @Command(BOT_COMMAND.TODAY)
  @Public()
  today(): Promise<string> {
    return this.botService.describeToday()
  }

  @Command(BOT_COMMAND.PENDING)
  @Public()
  pending(): Promise<string> {
    return this.botService.describePending()
  }

  @Start()
  @Help()
  @Public()
  help(): string {
    return HELP_MESSAGE
  }
}
