import { jest } from '@jest/globals'
import { Telegram, type Telegraf } from 'telegraf'
import { BOT_INFO } from './bot.constants'
import type { TelegramCall } from './bot.types'

export function standInForTelegram() {
  const call = jest.fn<TelegramCall>(async (method, _payload, options) => {
    if (method === 'getMe') return BOT_INFO

    if (method !== 'getUpdates' || !options?.signal) return true

    const { signal } = options

    return new Promise((_, reject) => {
      signal.addEventListener('abort', () =>
        reject(Object.assign(new Error('stopped'), { name: 'AbortError' })),
      )
    })
  })

  Object.defineProperty(Telegram.prototype, 'callApi', {
    configurable: true,
    value: call,
  })

  return call
}

export async function writeToBot(
  bot: Telegraf,
  chatId: number,
  text: string,
): Promise<void> {
  const [command = ''] = text.split(' ')

  const entities = command.startsWith('/')
    ? [{ type: 'bot_command' as const, offset: 0, length: command.length }]
    : []

  await bot.handleUpdate({
    update_id: 1,
    message: {
      message_id: 1,
      date: 0,
      chat: { id: chatId, type: 'group', title: 'Swoosh' },
      from: { id: 2, is_bot: false, first_name: 'Jane' },
      text,
      entities,
    },
  })
}
