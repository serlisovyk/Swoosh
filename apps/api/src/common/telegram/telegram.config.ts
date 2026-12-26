import type { TelegrafModuleOptions } from 'nestjs-telegraf'
import type { TelegramConfig } from '@/common/config'
import { allowOnlyChat } from './telegram.utils'

export function getTelegrafConfig(
  telegram: TelegramConfig | undefined,
): TelegrafModuleOptions {
  return {
    token: telegram?.botToken ?? '',
    middlewares: [allowOnlyChat(telegram?.chatId)],
    launchOptions: false,
  }
}
