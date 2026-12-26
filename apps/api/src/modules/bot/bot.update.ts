import { SkipThrottle } from '@nestjs/throttler'
import { Command, Help, Start, Update } from 'nestjs-telegraf'
import { Public } from '@/common/access'
import { BotService } from './bot.service'
import { HELP_MESSAGE } from './bot.constants'

@Update()
@SkipThrottle()
export class BotUpdate {
  constructor(private readonly botService: BotService) {}

  @Command('today')
  @Public()
  today(): Promise<string> {
    return this.botService.describeToday()
  }

  @Command('pending')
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
