import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { getBotToken } from 'nestjs-telegraf'
import type { Telegraf } from 'telegraf'
import {
  BOT_TOKEN,
  FOREIGN_CHAT_ID,
  OWNER_CHAT_ID,
} from '@tests/support/utils/bot.constants'
import { standInForTelegram, writeToBot } from '@tests/support/utils/bot.utils'

process.env.TELEGRAM_BOT_TOKEN = BOT_TOKEN
process.env.TELEGRAM_CHAT_ID = String(OWNER_CHAT_ID)

const { seedDay } = await import('@tests/support/utils/bot-day.utils')

const { createAppOnEmptyDatabase } =
  await import('@tests/support/utils/empty-app.utils')

const HELP = [
  '🤖 Commands',
  '/today - Orders, total and registrations of today (UTC)',
  '/pending - Reviews and individual orders that wait',
  '/help - The list of commands',
].join('\n')

function answer(text: string) {
  return [expect.objectContaining({ chat_id: OWNER_CHAT_ID, text })]
}

describe('commands of the bot', () => {
  const telegram = standInForTelegram()

  let app: INestApplication
  let bot: Telegraf

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    bot = app.get(getBotToken())
  })

  beforeEach(() => void telegram.mockClear())

  afterAll(async () => {
    await app.close()

    jest.restoreAllMocks()
  })

  async function ask(text: string, chatId = OWNER_CHAT_ID): Promise<unknown[]> {
    await writeToBot(bot, chatId, text)

    return telegram.mock.calls
      .filter(([method]) => method === 'sendMessage')
      .map(([, payload]) => payload)
  }

  test.each([
    ['/today', '📊 Today\nOrders: 0\nTotal: $0\nRegistrations: 0'],
    ['/pending', '⏳ Waiting for you\nReviews: 0\nIndividual orders: 0'],
    ['/help', HELP],
    ['/start', HELP],
  ])('answers %s on an empty shop', async (command, text) => {
    expect(await ask(command)).toEqual(answer(text))
  })

  test.each(['/today', '/pending', '/help', '/start'])(
    'does not answer %s of another chat',
    async (command) => {
      expect(await ask(command, FOREIGN_CHAT_ID)).toEqual([])
    },
  )

  test.each(['/unknown', 'how was the day?'])(
    'does not answer %s',
    async (text) => {
      expect(await ask(text)).toEqual([])
    },
  )

  describe('with a day of work', () => {
    beforeAll(() => seedDay(app))

    test('counts the orders of today without the cancelled, their total and the accounts', async () => {
      expect(await ask('/today')).toEqual(
        answer('📊 Today\nOrders: 2\nTotal: $640\nRegistrations: 3'),
      )
    })

    test('counts what waits for the owner', async () => {
      expect(await ask('/pending')).toEqual(
        answer('⏳ Waiting for you\nReviews: 2\nIndividual orders: 1'),
      )
    })
  })
})
