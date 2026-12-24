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

const CREATE = `mutation ($input: ContactRequestInput!) {
  createContactRequest(input: $input)
}`

const QUESTION = {
  name: 'Jane',
  email: 'jane@example.com',
  message: 'When will size 42 be back?',
}

const LIST = `query ($input: ContactRequestsInput!) {
  contactRequests(input: $input) {
    total
    items { name email message createdAt }
  }
}`

const LIST_IDS = `query {
  contactRequests(input: {}) { items { id } }
}`

const DELETE = 'mutation ($id: ID!) { deleteContactRequest(id: $id) }'

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

const TAKEN_IN = { data: { createContactRequest: true } }

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

function page(total: number, ...names: string[]): object {
  return {
    data: {
      contactRequests: { total, items: names.map((name) => ({ name })) },
    },
  }
}

describe('contact requests', () => {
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
    await database.db.$client.query('delete from contact_requests')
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

  function send(input: object = QUESTION): Promise<unknown> {
    return ask(CREATE, { input }, CAPTCHA_HEADERS)
  }

  async function readRequests(): Promise<unknown[]> {
    const { rows } = await database.db.$client.query<object>(
      'select name, email, message from contact_requests',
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

  async function insertRequests(...names: string[]): Promise<void> {
    for (const name of names) {
      await database.db.$client.query(
        'insert into contact_requests (name, email, message) values ($1, $2, $3)',
        [name, QUESTION.email, QUESTION.message],
      )
    }
  }

  async function readId(name: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from contact_requests where name = $1',
      [name],
    )

    const [request] = rows

    if (!request) throw new Error('The request is not there')

    return request.id
  }

  describe('from a guest', () => {
    test('saves the request and queues its letter to the manager', async () => {
      expect(await send()).toEqual(TAKEN_IN)

      expect(await readRequests()).toEqual([QUESTION])
      expect(await readLetters()).toMatchObject([
        { to: 'manager@example.com', replyTo: 'jane@example.com' },
      ])
    })

    test('trims the fields and takes the longest ones', async () => {
      const name = 'a'.repeat(100)
      const message = 'é'.repeat(1000)

      await send({
        name: ` ${name} `,
        email: ' jane@example.com ',
        message: `\n${message}\n`,
      })

      expect(await readRequests()).toEqual([
        { name, email: QUESTION.email, message },
      ])
    })

    test('takes an address with signs before the at', async () => {
      const email = "o'brien+shop@example.com"

      expect(await send({ ...QUESTION, email })).toEqual(TAKEN_IN)

      expect(await readRequests()).toEqual([{ ...QUESTION, email }])
    })

    test.each([
      [{ name: ' ' }, { name: 'REQUIRED' }],
      [{ name: 'a'.repeat(101) }, { name: 'TOO_LONG' }],
      [{ email: '' }, { email: 'REQUIRED' }],
      [{ email: 'jane' }, { email: 'INVALID' }],
      [{ email: `${'a'.repeat(250)}@example.com` }, { email: 'TOO_LONG' }],
      [{ email: 'jane@example.com, x@example.com' }, { email: 'INVALID' }],
      [{ email: 'jane@example.com\r\nBcc: x@evil.com' }, { email: 'INVALID' }],
      [{ email: '"a\r\nBcc: x@evil.com"@example.com' }, { email: 'INVALID' }],
      [{ email: '"<x@evil.com>, y"@example.com' }, { email: 'INVALID' }],
      [{ email: 'a\u2028b@example.com' }, { email: 'INVALID' }],
      [{ email: 'a\u202Eb@example.com' }, { email: 'INVALID' }],
      [{ email: 'j\u0430ne@example.com' }, { email: 'INVALID' }],
      [{ message: '\n' }, { message: 'REQUIRED' }],
      [{ message: 'a'.repeat(1001) }, { message: 'TOO_LONG' }],
    ])('refuses %j at its field', async (changes, fields) => {
      const body = await send({ ...QUESTION, ...changes })

      expect(body).toMatchObject(refusal({ code: 'VALIDATION_FAILED', fields }))
      expect(await readRequests()).toEqual([])
      expect(await readLetters()).toEqual([])
    })

    test('refuses a request without the captcha', async () => {
      const body = await ask(CREATE, { input: QUESTION })

      expect(body).toMatchObject(refusal({ code: 'CAPTCHA_FAILED' }))
      expect(await readRequests()).toEqual([])
    })

    test('takes 5 requests in 5 minutes', async () => {
      for (let call = 0; call < 5; call += 1) {
        expect(await send()).toEqual(TAKEN_IN)
      }

      expect(await send()).toMatchObject(
        refusal({ code: 'TOO_MANY_REQUESTS', retryAfter: 300 }),
      )
      expect(await readRequests()).toHaveLength(5)
    })

    test('keeps no request and no letter when the letter fails', async () => {
      const jobsService = app.get(JobsService)
      const add = jobsService.add.bind(jobsService)

      jest.spyOn(jobsService, 'add').mockImplementation(async (...job) => {
        await add(...job)

        throw new Error('the letter was not queued')
      })

      expect(await send()).toMatchObject(refusal({ code: 'INTERNAL' }))
      expect(await readRequests()).toEqual([])
      expect(await readLetters()).toEqual([])
    })
  })

  describe.each(['MANAGER', 'ADMIN'])('for the role %s', (role) => {
    let cookie: string

    beforeEach(async () => {
      cookie = await signIn(role)
    })

    test('shows what a guest sent', async () => {
      await send()

      expect(await list(cookie)).toEqual({
        data: {
          contactRequests: {
            total: 1,
            items: [{ ...QUESTION, createdAt: expect.any(String) }],
          },
        },
      })
    })

    test('deletes a request once', async () => {
      await insertRequests('first', 'second')

      const id = await readId('first')

      expect(await askAs(app, cookie, DELETE, { id })).toEqual({
        data: { deleteContactRequest: true },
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
      await insertRequests('first', 'second', 'third')

      expect(await list(cookie, { pageSize: 2 })).toMatchObject(
        page(3, 'third', 'second'),
      )
      expect(await list(cookie, { page: 2, pageSize: 2 })).toMatchObject(
        page(3, 'first'),
      )
    })

    test('keeps the order of requests of the same moment', async () => {
      await insertRequests('first', 'second', 'third')

      await database.db.$client.query(
        'update contact_requests set created_at = now()',
      )

      const { rows } = await database.db.$client.query<{ name: string }>(
        'select name from contact_requests order by id desc',
      )

      for (const [index, { name }] of rows.entries()) {
        const body = await list(cookie, { page: index + 1, pageSize: 1 })

        expect(body).toMatchObject(page(3, name))
      }
    })

    test('refuses a page that is too large', async () => {
      expect(await list(cookie, { pageSize: 101 })).toMatchObject(
        refusal({
          code: 'VALIDATION_FAILED',
          fields: { pageSize: 'INVALID' },
        }),
      )
    })

    test.each([
      ['a wrong', 'first', 'BAD_REQUEST'],
      ['an unknown', UNKNOWN_ID, 'NOT_FOUND'],
    ])('does not delete by %s id', async (_, id, code) => {
      await insertRequests('first')

      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code }),
      )
      expect(await readRequests()).toHaveLength(1)
    })
  })

  describe.each([
    ['a guest', undefined, 'UNAUTHORIZED'],
    ['a customer', 'USER', 'FORBIDDEN'],
  ])('for %s', (_, role, code) => {
    let cookie: string

    beforeEach(async () => {
      cookie = role ? await signIn(role) : ''

      await insertRequests('first')
    })

    test('shows nothing', async () => {
      expect(await askAs(app, cookie, LIST_IDS)).toMatchObject(
        refusal({ code }),
      )
    })

    test('deletes nothing', async () => {
      const id = await readId('first')

      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code }),
      )
      expect(await readRequests()).toHaveLength(1)
    })
  })
})
