import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { Telegraf, TelegramError } from 'telegraf'
import type { AppEnv, TelegramConfig } from '@/common/config'
import { TELEGRAM_COMMANDS } from '@/common/telegram'
import { TelegramPollingService } from '@/common/telegram/telegram-polling.service'
import { minutes } from '@/shared/utils'
import { BOT_TOKEN, OWNER_CHAT_ID } from '@tests/support/utils/bot.constants'
import { standInForTelegram, writeToBot } from '@tests/support/utils/bot.utils'

const TELEGRAM = { botToken: BOT_TOKEN, chatId: String(OWNER_CHAT_ID) }

const NETWORK_ERROR = Object.assign(
  new Error(`request to https://api.telegram.org/bot${BOT_TOKEN}/getMe failed`),
  { name: 'FetchError' },
)

const REFUSAL = new TelegramError({
  error_code: 401,
  description: 'Unauthorized',
})

describe('TelegramPollingService', () => {
  let telegram: ReturnType<typeof standInForTelegram>
  let bot: Telegraf
  let log: jest.SpiedFunction<Logger['error']>

  beforeEach(() => {
    jest.useFakeTimers()

    telegram = standInForTelegram()
    bot = new Telegraf(BOT_TOKEN)
    log = jest.spyOn(Logger.prototype, 'error').mockImplementation(jest.fn())
  })

  afterEach(() => {
    jest.useRealTimers()

    jest.restoreAllMocks()
  })

  function createService(config?: TelegramConfig): TelegramPollingService {
    const configService = new ConfigService<AppEnv, true>({ telegram: config })

    return new TelegramPollingService(configService, bot)
  }

  async function start(
    config?: TelegramConfig,
  ): Promise<TelegramPollingService> {
    const service = createService(config)

    service.onApplicationBootstrap()

    await jest.advanceTimersByTimeAsync(0)

    return service
  }

  function calls(method: string): unknown[] {
    return telegram.mock.calls
      .filter(([called]) => called === method)
      .map(([, payload]) => payload)
  }

  test('gives Telegram the menu and takes the commands', async () => {
    await start(TELEGRAM)

    expect(calls('setMyCommands')).toEqual([{ commands: TELEGRAM_COMMANDS }])
    expect(calls('getUpdates')).toHaveLength(1)
  })

  test('does not start without the variables', async () => {
    await start()

    expect(telegram).not.toHaveBeenCalled()
  })

  test('tries again in a minute, with a log without the token', async () => {
    telegram.mockRejectedValueOnce(NETWORK_ERROR)

    await start(TELEGRAM)

    await jest.advanceTimersByTimeAsync(minutes(1) - 1)

    expect(calls('getUpdates')).toHaveLength(0)

    await jest.advanceTimersByTimeAsync(1)

    expect(calls('getUpdates')).toHaveLength(1)
    expect(log.mock.calls).toEqual([
      [
        'The bot takes no commands, it tries again in a minute: Telegram did not answer',
      ],
    ])
  })

  test('starts again after Telegram ends the polling', async () => {
    const standIn = telegram.getMockImplementation()
    let isRefused = false

    telegram.mockImplementation(async (method, payload, options) => {
      if (method === 'getUpdates' && !isRefused) {
        isRefused = true

        throw REFUSAL
      }

      return standIn?.(method, payload, options)
    })

    await start(TELEGRAM)

    await jest.advanceTimersByTimeAsync(minutes(1))

    expect(calls('setMyCommands')).toHaveLength(2)
    expect(log).toHaveBeenCalledWith(
      'The bot takes no commands, it tries again in a minute: 401: Unauthorized',
    )
  })

  test('stops while it waits for the next try', async () => {
    telegram.mockRejectedValueOnce(NETWORK_ERROR)

    const service = await start(TELEGRAM)

    service.onModuleDestroy()

    expect(jest.getTimerCount()).toBe(0)
  })

  test('does not begin to take commands after the shutdown', async () => {
    const service = createService(TELEGRAM)

    service.onApplicationBootstrap()
    service.onModuleDestroy()

    await jest.advanceTimersByTimeAsync(minutes(1))

    expect(calls('getUpdates')).toHaveLength(0)
    expect(log).not.toHaveBeenCalled()
  })

  test('does not try again after the bot is stopped at the shutdown', async () => {
    const service = await start(TELEGRAM)

    service.onModuleDestroy()
    bot.stop()

    await jest.advanceTimersByTimeAsync(minutes(1))

    expect(calls('setMyCommands')).toHaveLength(1)
    expect(log).not.toHaveBeenCalled()
  })

  test.each([
    [
      'without the address of the request',
      NETWORK_ERROR,
      'Telegram did not answer',
    ],
    ['with the answer of Telegram', REFUSAL, '401: Unauthorized'],
    ['with its own error', new Error('no database'), new Error('no database')],
  ])('logs a command that fails %s', async (_, failure, reason) => {
    createService(TELEGRAM)

    bot.use(async () => {
      throw failure
    })

    await writeToBot(bot, OWNER_CHAT_ID, '/today')

    expect(log.mock.calls).toEqual([['A command of the bot failed', reason]])
  })
})
