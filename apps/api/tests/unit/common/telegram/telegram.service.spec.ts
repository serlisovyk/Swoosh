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
import { JobsService, type JobDefinition } from '@/common/jobs'
import { TelegramService } from '@/common/telegram'

const UNUSED_DATABASE_URL = 'postgresql://swoosh:swoosh@127.0.0.1:1/swoosh'

const JOB_ID = '8f14e45f-ceea-467f-9a35-2f5f1c1a6d11'

const TELEGRAM = { botToken: '1:not-a-real-token', chatId: '-100123' }

interface QueuedMessage {
  definition: JobDefinition
  name: string
  data: object
}

describe('TelegramService', () => {
  let bot: Telegraf

  beforeEach(() => {
    bot = new Telegraf(TELEGRAM.botToken)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  async function queue(
    send: (telegramService: TelegramService) => Promise<void>,
    telegram?: TelegramConfig,
  ): Promise<QueuedMessage> {
    const configService = new ConfigService<AppEnv, true>({
      database: { url: UNUSED_DATABASE_URL },
      telegram,
    })
    const jobsService = new JobsService(configService)
    const register = jest.spyOn(jobsService, 'register')
    const add = jest.spyOn(jobsService, 'add').mockResolvedValue()

    await send(new TelegramService(configService, jobsService, bot))

    const definition = register.mock.lastCall?.[0]
    const [name, data] = add.mock.lastCall ?? []

    if (!definition || !name || !data) {
      throw new Error('The message was not queued')
    }

    return { definition, name, data }
  }

  function queueRegistration(
    telegram?: TelegramConfig,
  ): Promise<QueuedMessage> {
    return queue((service) => service.sendRegistration(), telegram)
  }

  test.each<[string, (service: TelegramService) => Promise<void>, string]>([
    [
      'a new order',
      (service) =>
        service.sendOrder({
          number: 1024,
          total: 12_900,
          delivery: 'Courier',
          hasNewAccount: false,
        }),
      '🛒 New order #1024\nTotal: $129\nDelivery: Courier',
    ],
    [
      'an order with a new account',
      (service) =>
        service.sendOrder({
          number: 1024,
          total: 12_900,
          delivery: 'Store pickup',
          hasNewAccount: true,
        }),
      '🛒 New order #1024\nTotal: $129\nDelivery: Store pickup\nAccount created with the order',
    ],
    [
      'a payment',
      (service) =>
        service.sendOrderPayment({
          number: 1024,
          total: 12_900,
          event: 'PAID',
        }),
      '💰 Order #1024 paid\nAmount: $129',
    ],
    [
      'returned money',
      (service) =>
        service.sendOrderPayment({
          number: 1024,
          total: 12_900,
          event: 'REFUNDED',
        }),
      '↩️ Order #1024 refunded\nAmount: $129',
    ],
    [
      'a question from the contact form',
      (service) => service.sendContactRequest(),
      '✉️ New question from the contact form',
    ],
    [
      'a request for an individual order',
      (service) => service.sendIndividualOrder(),
      '👟 New individual order request',
    ],
    [
      'a review',
      (service) => service.sendReview({ productName: 'Forum', rating: 4 }),
      '⭐ Review waiting for approval\nProduct: Forum\nRating: 4 of 5',
    ],
  ])('queues the message of %s', async (_, send, text) => {
    const { data } = await queue(send)

    expect(data).toEqual({ text })
  })

  test('queues the message of a registration', async () => {
    const { definition, name, data } = await queueRegistration()

    expect(name).toBe(definition.name)
    expect(data).toEqual({ text: '👤 New user registered' })
  })

  test('writes the message to the log without a token', async () => {
    const send = jest.spyOn(bot.telegram, 'sendMessage')
    const log = jest.spyOn(Logger.prototype, 'log')

    const { definition, data } = await queueRegistration()

    await definition.handle(data, JOB_ID)

    expect(log).toHaveBeenCalledWith('Telegram message: 👤 New user registered')
    expect(send).not.toHaveBeenCalled()
  })

  test('sends the message to the chat', async () => {
    const call = jest.spyOn(bot.telegram, 'callApi').mockResolvedValue(true)

    const { definition, data } = await queueRegistration(TELEGRAM)

    await definition.handle(data, JOB_ID)

    expect(call).toHaveBeenCalledWith(
      'sendMessage',
      expect.objectContaining({
        chat_id: TELEGRAM.chatId,
        text: '👤 New user registered',
      }),
    )
  })

  test('fails the job with the answer of Telegram', async () => {
    jest
      .spyOn(bot.telegram, 'sendMessage')
      .mockRejectedValue(
        new TelegramError({ error_code: 401, description: 'Unauthorized' }),
      )

    const { definition, data } = await queueRegistration(TELEGRAM)

    await expect(definition.handle(data, JOB_ID)).rejects.toThrow(
      /^Telegram did not accept the message: 401: Unauthorized$/,
    )
  })

  test('fails the job without the address of the request, which has the token', async () => {
    jest
      .spyOn(bot.telegram, 'sendMessage')
      .mockRejectedValue(
        new Error(
          `request to https://api.telegram.org/bot${TELEGRAM.botToken}/sendMessage failed`,
        ),
      )

    const { definition, data } = await queueRegistration(TELEGRAM)

    const error: unknown = await definition
      .handle(data, JOB_ID)
      .catch((thrown: unknown) => thrown)

    expect(error).toEqual(new Error('Telegram did not answer'))
    expect(error).not.toHaveProperty('cause')
  })
})
