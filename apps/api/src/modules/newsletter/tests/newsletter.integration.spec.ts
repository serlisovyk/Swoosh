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
import { createTestApp, postQuery } from '@/tests/utils/app.utils'
import { acceptCaptcha } from '@/tests/utils/captcha.utils'
import { resetDatabase } from '@/tests/utils/database.utils'

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

const SUBSCRIBE = `mutation ($input: NewsletterSubscriptionInput!) {
  subscribeToNewsletter(input: $input)
}`

const EMAIL = 'reader@example.com'

const TAKEN_IN = { data: { subscribeToNewsletter: true } }

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('newsletter', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    app = await createTestApp()

    await resetDatabase(app.get(DatabaseService))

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
})
