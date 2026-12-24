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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'

const JOB_TIMEOUT_MS = 30000

jest.setTimeout(JOB_TIMEOUT_MS)

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

const CREATE = `mutation ($input: IndividualOrderInput!) {
  createIndividualOrder(input: $input)
}`

const ORDER = {
  name: 'Jane',
  phone: '12025550123',
  email: 'jane@example.com',
  message: 'Looking for Air Max 90, size 42',
}

const LIST = `query ($input: IndividualOrdersInput!) {
  individualOrders(input: $input) {
    total
    items { name phone email message status createdAt }
  }
}`

const LIST_IDS = `query {
  individualOrders(input: {}) { items { id } }
}`

const CHANGE_STATUS = `mutation ($id: ID!, $input: IndividualOrderStatusInput!) {
  changeIndividualOrderStatus(id: $id, input: $input) { name status }
}`

const DELETE = 'mutation ($id: ID!) { deleteIndividualOrder(id: $id) }'

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

const TAKEN_IN = { data: { createIndividualOrder: true } }

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

function page(total: number, ...names: string[]): object {
  return {
    data: {
      individualOrders: { total, items: names.map((name) => ({ name })) },
    },
  }
}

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

  async function ask(
    query: string,
    variables?: object,
    headers: Record<string, string> = {},
  ): Promise<unknown> {
    const response = await postQuery(app, query, variables, headers)

    return response.json()
  }

  function send(input: object = ORDER): Promise<unknown> {
    return ask(CREATE, { input }, CAPTCHA_HEADERS)
  }

  async function readOrders(): Promise<unknown[]> {
    const { rows } = await database.db.$client.query<object>(
      'select name, phone, email, message, status from individual_orders',
    )

    return rows
  }

  async function readLetters(): Promise<unknown[]> {
    const { rows } = await database.db.$client.query<{ data: object }>(
      "select data from pgboss.job where name = 'send-email'",
    )

    return rows.map(({ data }) => data)
  }

  async function signIn(role: string): Promise<string> {
    const cookie = await registerCustomer(app, 'staff@example.com', 'secret123')

    await database.db.$client.query('update users set role = $1', [role])

    return cookie
  }

  function list(cookie: string, input: object = {}): Promise<unknown> {
    return askAs(app, cookie, LIST, { input })
  }

  async function insertOrders(...names: string[]): Promise<void> {
    for (const name of names) {
      await database.db.$client.query(
        'insert into individual_orders (name, phone, email) values ($1, $2, $3)',
        [name, ORDER.phone, ORDER.email],
      )
    }
  }

  async function setStatus(name: string, status: string): Promise<void> {
    await database.db.$client.query(
      'update individual_orders set status = $2 where name = $1',
      [name, status],
    )
  }

  async function readId(name: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from individual_orders where name = $1',
      [name],
    )

    const [order] = rows

    if (!order) throw new Error('The request is not there')

    return order.id
  }

  function changeStatus(
    cookie: string,
    id: string,
    status: string,
  ): Promise<unknown> {
    return askAs(app, cookie, CHANGE_STATUS, { id, input: { status } })
  }

  describe('from a guest', () => {
    test('saves a new request and queues its letter to the manager', async () => {
      expect(await send()).toEqual(TAKEN_IN)

      expect(await readOrders()).toEqual([{ ...ORDER, status: 'NEW' }])
      expect(await readLetters()).toMatchObject([
        { to: 'manager@example.com', replyTo: 'jane@example.com' },
      ])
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

      expect(body).toMatchObject(refusal({ code: 'VALIDATION_FAILED', fields }))
      expect(await readOrders()).toEqual([])
      expect(await readLetters()).toEqual([])
    })

    test('refuses a request without the captcha', async () => {
      const body = await ask(CREATE, { input: ORDER })

      expect(body).toMatchObject(refusal({ code: 'CAPTCHA_FAILED' }))
      expect(await readOrders()).toEqual([])
    })

    test('takes 5 requests in 5 minutes', async () => {
      for (let call = 0; call < 5; call += 1) {
        expect(await send()).toEqual(TAKEN_IN)
      }

      expect(await send()).toMatchObject(
        refusal({ code: 'TOO_MANY_REQUESTS', retryAfter: 300 }),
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

      expect(await send()).toMatchObject(refusal({ code: 'INTERNAL' }))
      expect(await readOrders()).toEqual([])
      expect(await readLetters()).toEqual([])
    })
  })

  describe.each(['MANAGER', 'ADMIN'])('for the role %s', (role) => {
    let cookie: string

    beforeEach(async () => {
      cookie = await signIn(role)
    })

    test('shows what a guest sent, as new', async () => {
      await send()

      expect(await list(cookie)).toEqual({
        data: {
          individualOrders: {
            total: 1,
            items: [{ ...ORDER, status: 'NEW', createdAt: expect.any(String) }],
          },
        },
      })
    })

    test('moves a request from any status to any other', async () => {
      await insertOrders('first', 'second')

      const id = await readId('first')

      for (const status of [
        'IN_PROGRESS',
        'CONTACTED',
        'COMPLETED',
        'SPAM',
        'ARCHIVED',
        'NEW',
      ]) {
        expect(await changeStatus(cookie, id, status)).toEqual({
          data: { changeIndividualOrderStatus: { name: 'first', status } },
        })
        expect(await list(cookie, { status })).toMatchObject({
          data: {
            individualOrders: {
              items: expect.arrayContaining([
                expect.objectContaining({ name: 'first' }),
              ]),
            },
          },
        })
      }

      expect(await readOrders()).toContainEqual(
        expect.objectContaining({ name: 'second', status: 'NEW' }),
      )
    })

    test('deletes a request once', async () => {
      await insertOrders('first', 'second')

      const id = await readId('first')

      expect(await askAs(app, cookie, DELETE, { id })).toEqual({
        data: { deleteIndividualOrder: true },
      })
      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code: 'NOT_FOUND' }),
      )
      expect(await list(cookie)).toMatchObject(page(1, 'second'))
    })
  })

  describe('list', () => {
    let cookie: string

    beforeEach(async () => {
      cookie = await signIn('MANAGER')
    })

    test('is empty before the first request', async () => {
      expect(await list(cookie)).toEqual(page(0))
    })

    test('gives the newest first, in pages', async () => {
      await insertOrders('first', 'second', 'third')

      expect(await list(cookie, { pageSize: 2 })).toMatchObject(
        page(3, 'third', 'second'),
      )
      expect(await list(cookie, { page: 2, pageSize: 2 })).toMatchObject(
        page(3, 'first'),
      )
    })

    test('keeps the order of requests of the same moment', async () => {
      await insertOrders('first', 'second', 'third')

      await database.db.$client.query(`
        update individual_orders set created_at = now(), id = case name
          when 'first' then '00000000-0000-4000-8000-000000000001'::uuid
          when 'second' then '00000000-0000-4000-8000-000000000002'::uuid
          else '00000000-0000-4000-8000-000000000003'::uuid
        end
      `)

      expect(await list(cookie)).toMatchObject(
        page(3, 'third', 'second', 'first'),
      )
    })

    test('leaves the requests of one status', async () => {
      await insertOrders('first', 'second', 'third')
      await setStatus('first', 'SPAM')
      await setStatus('third', 'SPAM')

      expect(await list(cookie, { status: 'SPAM', pageSize: 1 })).toMatchObject(
        page(2, 'third'),
      )
      expect(await list(cookie, { status: 'NEW' })).toMatchObject(
        page(1, 'second'),
      )
      expect(await list(cookie, { status: null })).toMatchObject(
        page(3, 'third', 'second', 'first'),
      )
    })

    test('refuses a status that does not exist', async () => {
      expect(await list(cookie, { status: 'DONE' })).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
    })

    test.each([
      ['a wrong', 'first', 'BAD_REQUEST'],
      ['an unknown', UNKNOWN_ID, 'NOT_FOUND'],
    ])('neither changes nor deletes by %s id', async (_, id, code) => {
      await insertOrders('first')

      expect(await changeStatus(cookie, id, 'SPAM')).toMatchObject(
        refusal({ code }),
      )
      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code }),
      )
      expect(await readOrders()).toMatchObject([{ status: 'NEW' }])
    })

    test('does not set a status that does not exist', async () => {
      await insertOrders('first')

      const id = await readId('first')

      expect(await changeStatus(cookie, id, 'DONE')).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
      expect(await readOrders()).toMatchObject([{ status: 'NEW' }])
    })

    test('refuses a page that is too large', async () => {
      expect(await list(cookie, { pageSize: 101 })).toMatchObject(
        refusal({
          code: 'VALIDATION_FAILED',
          fields: { pageSize: 'INVALID' },
        }),
      )
    })
  })

  describe.each([
    ['a guest', undefined, 'UNAUTHORIZED'],
    ['a customer', 'USER', 'FORBIDDEN'],
  ])('for %s', (_, role, code) => {
    let cookie: string

    beforeEach(async () => {
      cookie = role ? await signIn(role) : ''

      await insertOrders('first')
    })

    test('shows nothing', async () => {
      expect(await askAs(app, cookie, LIST_IDS)).toMatchObject(
        refusal({ code }),
      )
    })

    test('changes no status', async () => {
      const id = await readId('first')

      expect(await changeStatus(cookie, id, 'SPAM')).toMatchObject(
        refusal({ code }),
      )
      expect(await readOrders()).toMatchObject([{ status: 'NEW' }])
    })

    test('deletes nothing', async () => {
      const id = await readId('first')

      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code }),
      )
      expect(await readOrders()).toHaveLength(1)
    })
  })
})
