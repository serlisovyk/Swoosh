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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

const SUBSCRIBE = `mutation ($input: NewsletterSubscriptionInput!) {
  subscribeToNewsletter(input: $input)
}`

const LIST = `query ($input: NewsletterSubscriptionsInput!) {
  newsletterSubscriptions(input: $input) {
    total
    items { email createdAt }
  }
}`

const LIST_IDS = `query {
  newsletterSubscriptions(input: {}) { items { id } }
}`

const DELETE = 'mutation ($id: ID!) { deleteNewsletterSubscription(id: $id) }'

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

const EMAIL = 'reader@example.com'

const TAKEN_IN = { data: { subscribeToNewsletter: true } }

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

function page(total: number, ...emails: string[]): object {
  return {
    data: {
      newsletterSubscriptions: {
        total,
        items: emails.map((email) => ({ email })),
      },
    },
  }
}

describe('newsletter', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    acceptCaptcha()

    app = await createTestApp()

    await resetDatabase(app.get(DatabaseService))

    cookie = await registerCustomer(app, 'staff@example.com', 'secret123')

    jest.restoreAllMocks()

    await app.close()
  })

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await database.db.$client.query('delete from newsletter_subscriptions')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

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

  function subscribe(email: string): Promise<unknown> {
    return ask(SUBSCRIBE, { input: { email } }, CAPTCHA_HEADERS)
  }

  async function readSubscriptions(): Promise<object[]> {
    const { rows } = await database.db.$client.query<object>(
      'select email, created_at from newsletter_subscriptions',
    )

    return rows
  }

  async function changeRole(role: string): Promise<void> {
    await database.db.$client.query('update users set role = $1', [role])
  }

  async function insertSubscriptions(...emails: string[]): Promise<void> {
    for (const email of emails) {
      await database.db.$client.query(
        'insert into newsletter_subscriptions (email) values ($1)',
        [email],
      )
    }
  }

  async function readId(email: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from newsletter_subscriptions where email = $1',
      [email],
    )

    const [subscription] = rows

    if (!subscription) throw new Error('The subscription is not there')

    return subscription.id
  }

  function list(input: object = {}): Promise<unknown> {
    return askAs(app, cookie, LIST, { input })
  }

  describe('from a guest', () => {
    test('saves the address trimmed and in lower case', async () => {
      expect(await subscribe(' Reader@Example.com ')).toEqual(TAKEN_IN)

      expect(await readSubscriptions()).toEqual([
        { email: EMAIL, created_at: expect.any(Date) },
      ])
    })

    test('answers a known address as a new one and changes nothing', async () => {
      await subscribe(EMAIL)

      const saved = await readSubscriptions()

      expect(await subscribe(EMAIL.toUpperCase())).toEqual(TAKEN_IN)
      expect(await readSubscriptions()).toEqual(saved)
    })

    test('saves one row when an address comes twice at once', async () => {
      const bodies = await Promise.all([subscribe(EMAIL), subscribe(EMAIL)])

      expect(bodies).toEqual([TAKEN_IN, TAKEN_IN])
      expect(await readSubscriptions()).toHaveLength(1)
    })

    test.each([
      [' ', 'REQUIRED'],
      ['reader', 'INVALID'],
      [`${'a'.repeat(250)}@example.com`, 'TOO_LONG'],
      ['reader@example.com, x@example.com', 'INVALID'],
      ['"a b"@example.com', 'INVALID'],
    ])('refuses the address %j', async (email, code) => {
      expect(await subscribe(email)).toMatchObject(
        refusal({ code: 'VALIDATION_FAILED', fields: { email: code } }),
      )
      expect(await readSubscriptions()).toEqual([])
    })

    test('refuses a call without the captcha', async () => {
      const body = await ask(SUBSCRIBE, { input: { email: EMAIL } })

      expect(body).toMatchObject(refusal({ code: 'CAPTCHA_FAILED' }))
      expect(await readSubscriptions()).toEqual([])
    })

    test('takes 5 calls in 5 minutes', async () => {
      for (let call = 0; call < 5; call += 1) {
        expect(await subscribe(EMAIL)).toEqual(TAKEN_IN)
      }

      expect(await subscribe(EMAIL)).toMatchObject(
        refusal({ code: 'TOO_MANY_REQUESTS', retryAfter: 300 }),
      )
    })
  })

  describe('for the administrator', () => {
    beforeEach(async () => {
      await changeRole('ADMIN')
    })

    test('shows an empty list before the first address', async () => {
      expect(await list()).toEqual(page(0))
    })

    test('shows what a guest sent', async () => {
      await subscribe(EMAIL)

      expect(await list()).toEqual({
        data: {
          newsletterSubscriptions: {
            total: 1,
            items: [{ email: EMAIL, createdAt: expect.any(String) }],
          },
        },
      })
    })

    test('gives the newest first, in pages', async () => {
      await insertSubscriptions(
        'first@example.com',
        'second@example.com',
        'third@example.com',
      )

      expect(await list({ pageSize: 2 })).toMatchObject(
        page(3, 'third@example.com', 'second@example.com'),
      )
      expect(await list({ page: 2, pageSize: 2 })).toMatchObject(
        page(3, 'first@example.com'),
      )
    })

    test('keeps the order of addresses of the same moment', async () => {
      await insertSubscriptions(
        'first@example.com',
        'second@example.com',
        'third@example.com',
      )

      await database.db.$client.query(
        'update newsletter_subscriptions set created_at = now()',
      )

      const { rows } = await database.db.$client.query<{ email: string }>(
        'select email from newsletter_subscriptions order by id desc',
      )

      for (const [index, { email }] of rows.entries()) {
        const body = await list({ page: index + 1, pageSize: 1 })

        expect(body).toMatchObject(page(3, email))
      }
    })

    test('deletes an address once', async () => {
      await insertSubscriptions('first@example.com', 'second@example.com')

      const id = await readId('first@example.com')

      expect(await askAs(app, cookie, DELETE, { id })).toEqual({
        data: { deleteNewsletterSubscription: true },
      })
      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code: 'NOT_FOUND' }),
      )
      expect(await list()).toMatchObject(page(1, 'second@example.com'))
    })

    test.each([
      ['a wrong', 'first', 'BAD_REQUEST'],
      ['an unknown', UNKNOWN_ID, 'NOT_FOUND'],
    ])('does not delete by %s id', async (_, id, code) => {
      await insertSubscriptions(EMAIL)

      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal({ code }),
      )
      expect(await readSubscriptions()).toHaveLength(1)
    })
  })

  describe.each([
    ['a guest', undefined, 'UNAUTHORIZED'],
    ['a customer', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('for %s', (_, role, code) => {
    let sent: string

    beforeEach(async () => {
      if (role) await changeRole(role)

      sent = role ? cookie : ''

      await insertSubscriptions(EMAIL)
    })

    test('shows nothing', async () => {
      expect(await askAs(app, sent, LIST_IDS)).toMatchObject(refusal({ code }))
    })

    test('deletes nothing', async () => {
      const id = await readId(EMAIL)

      expect(await askAs(app, sent, DELETE, { id })).toMatchObject(
        refusal({ code }),
      )
      expect(await readSubscriptions()).toHaveLength(1)
    })
  })
})
