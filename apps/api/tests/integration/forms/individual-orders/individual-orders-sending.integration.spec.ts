import type { INestApplication } from '@nestjs/common'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { refusal, refusalWith } from '@tests/support/utils/answers.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import {
  acceptCaptcha,
  sendWithCaptcha,
} from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { CREATE, ORDER } from '@tests/support/utils/individual-orders.constants'
import { readIndividualOrders } from '@tests/support/utils/individual-orders.utils'
import type { QueuedLetter } from '@tests/support/utils/jobs.types'
import {
  createJobsApp,
  readQueuedLetters,
} from '@tests/support/utils/jobs.utils'
import {
  failAfterMessage,
  readQueuedMessages,
} from '@tests/support/utils/telegram.utils'

const TAKEN_IN = { data: { createIndividualOrder: true } }

describe('individual orders', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()
  })

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await database.db.$client.query('delete from pgboss.job')
    await database.db.$client.query('delete from individual_orders')
    await database.db.$client.query('delete from users')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function ask(query: string, variables: object): Promise<unknown> {
    return sendQuery(app, query, variables)
  }

  function send(input: object = ORDER): Promise<unknown> {
    return sendWithCaptcha(app, CREATE, { input })
  }

  function readOrders(): Promise<unknown[]> {
    return readIndividualOrders(database)
  }

  function readLetters(): Promise<QueuedLetter[]> {
    return readQueuedLetters(database)
  }

  describe('from a guest', () => {
    test('saves a new request and queues its letter to the manager', async () => {
      expect(await send()).toEqual(TAKEN_IN)

      expect(await readOrders()).toEqual([{ ...ORDER, status: 'NEW' }])
      expect(await readLetters()).toMatchObject([
        { to: 'manager@example.com', replyTo: 'jane@example.com' },
      ])
    })

    test('writes to Telegram of it, without what was typed', async () => {
      await send()

      expect(await readQueuedMessages(app)).toEqual([
        '👟 New individual order request',
      ])
    })

    test('keeps no request when the message about it fails', async () => {
      failAfterMessage(app)

      expect(await send()).toMatchObject(refusal('INTERNAL'))
      expect(await readOrders()).toEqual([])
      expect(await readQueuedMessages(app)).toEqual([])
    })

    test.each([
      ['without a message', {}],
      ['with a null message', { message: null }],
    ])('takes a request %s', async (_, changes) => {
      const input = { ...ORDER, message: undefined, ...changes }

      expect(await send(input)).toEqual(TAKEN_IN)

      expect(await readOrders()).toEqual([
        { ...ORDER, message: null, status: 'NEW' },
      ])
    })

    test('trims the texts and takes the longest ones', async () => {
      const name = 'a'.repeat(100)
      const message = 'é'.repeat(1000)

      await send({
        ...ORDER,
        name: ` ${name} `,
        email: ' jane@example.com ',
        message: `\n${message}\n`,
      })

      expect(await readOrders()).toEqual([
        { ...ORDER, name, message, status: 'NEW' },
      ])
    })

    test.each([
      [{ name: ' ' }, { name: 'REQUIRED' }],
      [{ name: 'a'.repeat(101) }, { name: 'TOO_LONG' }],
      [{ phone: '' }, { phone: 'REQUIRED' }],
      [{ phone: '123456789012345678901' }, { phone: 'INVALID' }],
      [{ phone: '+1 202 555-01-23' }, { phone: 'INVALID' }],
      [{ email: '' }, { email: 'REQUIRED' }],
      [{ email: 'jane' }, { email: 'INVALID' }],
      [{ email: `${'a'.repeat(250)}@example.com` }, { email: 'TOO_LONG' }],
      [{ email: '"<x@evil.com>, y"@example.com' }, { email: 'INVALID' }],
      [{ message: '\n' }, { message: 'REQUIRED' }],
      [{ message: 'a'.repeat(1001) }, { message: 'TOO_LONG' }],
    ])('refuses %j at its field', async (changes, fields) => {
      const body = await send({ ...ORDER, ...changes })

      expect(body).toMatchObject(refusal('VALIDATION_FAILED', fields))
      expect(await readOrders()).toEqual([])
      expect(await readLetters()).toEqual([])
    })

    test('refuses a request without the captcha', async () => {
      const body = await ask(CREATE, { input: ORDER })

      expect(body).toMatchObject(refusal('CAPTCHA_FAILED'))
      expect(await readOrders()).toEqual([])
    })

    test('takes 5 requests in 5 minutes', async () => {
      for (let call = 0; call < 5; call += 1) {
        expect(await send()).toEqual(TAKEN_IN)
      }

      expect(await send()).toMatchObject(
        refusalWith({ code: 'TOO_MANY_REQUESTS', retryAfter: 300 }),
      )
      expect(await readOrders()).toHaveLength(5)
    })

    test('keeps no request and no letter when the letter fails', async () => {
      const jobsService = app.get(JobsService)
      const add = jobsService.add.bind(jobsService)

      jest.spyOn(jobsService, 'add').mockImplementation(async (...job) => {
        await add(...job)

        throw new Error('the letter was not queued')
      })

      expect(await send()).toMatchObject(refusal('INTERNAL'))
      expect(await readOrders()).toEqual([])
      expect(await readLetters()).toEqual([])
    })
  })
})
