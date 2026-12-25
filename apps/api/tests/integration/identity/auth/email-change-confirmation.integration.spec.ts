import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import {
  askAs,
  postLogin,
  readSessionCookie,
  registerAndDropLetter,
  registerCustomer,
} from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { queryRows } from '@tests/support/utils/database.utils'
import {
  BAD_TOKEN,
  CONFIRM,
  CONFIRMED,
  EMAIL,
  INPUT,
  ME,
  NEW_EMAIL,
  OTHER_EMAIL,
  PASSWORD,
  THIRD_EMAIL,
  UNAUTHORIZED,
} from '@tests/support/utils/email-change.constants'
import { requestAndReadEmailChange } from '@tests/support/utils/email-change.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import type { QueuedLetter } from '@tests/support/utils/jobs.types'
import {
  readQueuedLetters,
  waitForAllJobs,
} from '@tests/support/utils/jobs.utils'
import {
  FULL_PRICE,
  MY_ORDERS,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'
import type { StoredToken } from '@tests/support/utils/tokens.types'
import {
  findStoredTokens,
  insertToken as insertStoredToken,
} from '@tests/support/utils/tokens.utils'

const TAKEN = refusal('VALIDATION_FAILED', { email: 'TAKEN' })

const TOKEN = 'a-token-of-the-letter'

describe('change of the email', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let sizeId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    sizeId = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query('delete from users')
    await query('update product_sizes set stock = 5')

    cookie = await signUp(EMAIL)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  function query<T extends object>(text: string): Promise<T[]> {
    return queryRows<T>(database, text)
  }

  function signUp(email: string): Promise<string> {
    return registerAndDropLetter(app, email, PASSWORD)
  }

  function findLetters(): Promise<QueuedLetter[]> {
    return readQueuedLetters(database)
  }

  async function findTokens(): Promise<StoredToken[]> {
    const tokens = await findStoredTokens(database)

    return tokens.filter(({ purpose }) => purpose === 'EMAIL_CHANGE')
  }

  function requestAndReadToken(
    input: object = INPUT,
    as = cookie,
  ): Promise<string> {
    return requestAndReadEmailChange(app, as, input)
  }

  function confirm(token: string, as = cookie): Promise<unknown> {
    return askAs(app, as, CONFIRM, { input: { token } })
  }

  function me(as = cookie): Promise<unknown> {
    return askAs(app, as, ME)
  }

  async function logIn(email: string, password = PASSWORD): Promise<string> {
    return readSessionCookie(await postLogin(app, email, password))
  }

  function insertToken(purpose: string, lifetime = '1 hour'): Promise<void> {
    return insertStoredToken(database, {
      email: EMAIL,
      purpose,
      token: TOKEN,
      lifetime,
      newEmail: NEW_EMAIL,
    })
  }

  describe('the confirmation', () => {
    test('changes the email of the account and confirms it', async () => {
      const token = await requestAndReadToken()

      const body = await confirm(token)

      expect(body).toEqual(CONFIRMED)
      expect(await me()).toEqual({
        data: {
          me: { email: NEW_EMAIL, emailConfirmedAt: expect.any(String) },
        },
      })
      expect(await logIn(NEW_EMAIL)).toContain('swoosh_session=')
      expect(await logIn(EMAIL)).toBe('')
      expect(await findTokens()).toEqual([])
    })

    test('ends the other sessions and keeps the present one', async () => {
      const second = await logIn(EMAIL)
      const token = await requestAndReadToken()

      await confirm(token)

      expect(await me(second)).toMatchObject(UNAUTHORIZED)
      expect(await me()).toMatchObject({ data: { me: { email: NEW_EMAIL } } })
    })

    test('tells the old address without a link of its own', async () => {
      const token = await requestAndReadToken()

      await confirm(token)

      const [letter, ...otherLetters] = await findLetters()

      expect(otherLetters).toEqual([])
      expect(letter?.to).toBe(EMAIL)
      expect(letter?.text).toContain('If this was not you')
      expect(letter?.text).not.toContain('token=')
    })

    test.each(['PASSWORD_RESET', 'EMAIL_CONFIRMATION'])(
      'cancels the earlier link of %s',
      async (purpose) => {
        const token = await requestAndReadToken()
        await insertToken(purpose)

        await confirm(token)

        expect(await query('select from one_time_tokens')).toEqual([])
      },
    )

    test('shows the guest orders of the new address only', async () => {
      const oldOrder = { ...PICKUP_ORDER, email: EMAIL }
      const newOrder = { ...PICKUP_ORDER, email: NEW_EMAIL }
      await query('update users set email_confirmed_at = now()')
      await placeOrder(app, sizeId, { ...oldOrder, expectedTotal: FULL_PRICE })
      const id = await placeOrder(app, sizeId, {
        ...newOrder,
        expectedTotal: FULL_PRICE,
      })
      await query('delete from pgboss.job')
      const token = await requestAndReadToken()
      const before = await askAs(app, cookie, MY_ORDERS, { input: {} })

      await confirm(token)

      const after = await askAs(app, cookie, MY_ORDERS, { input: {} })

      expect(before).not.toMatchObject({
        data: { myOrders: { items: [{ id }] } },
      })
      expect(after).toMatchObject({
        data: { myOrders: { total: 1, items: [{ id }] } },
      })
    })

    test.each([
      ['an expired token', 'EMAIL_CHANGE', '-1 second'],
      ['a token of another purpose', 'PASSWORD_RESET', '1 hour'],
    ])('refuses %s', async (_name, purpose, lifetime) => {
      await insertToken(purpose, lifetime)

      const body = await confirm(TOKEN)

      expect(body).toMatchObject(BAD_TOKEN)
      expect(await me()).toMatchObject({ data: { me: { email: EMAIL } } })
    })

    test('refuses a replaced token', async () => {
      const first = await requestAndReadToken()
      await requestAndReadToken({ ...INPUT, email: THIRD_EMAIL })

      const body = await confirm(first)

      expect(body).toMatchObject(BAD_TOKEN)
      expect(await me()).toMatchObject({ data: { me: { email: EMAIL } } })
    })

    test('works once', async () => {
      const token = await requestAndReadToken()
      await confirm(token)

      const body = await confirm(token)

      expect(body).toMatchObject(BAD_TOKEN)
    })

    test('changes nothing for a guest and keeps the link', async () => {
      const token = await requestAndReadToken()

      const body = await confirm(token, '')

      expect(body).toMatchObject(UNAUTHORIZED)
      expect(await confirm(token)).toEqual(CONFIRMED)
    })

    test('changes nothing in another account and keeps the link', async () => {
      const other = await signUp(OTHER_EMAIL)
      const token = await requestAndReadToken()

      const body = await confirm(token, other)

      expect(body).toMatchObject(BAD_TOKEN)
      expect(await me(other)).toMatchObject({
        data: { me: { email: OTHER_EMAIL } },
      })
      expect(await confirm(token)).toEqual(CONFIRMED)
    })

    test('refuses an address taken while the letter was coming', async () => {
      const token = await requestAndReadToken()
      await registerCustomer(app, NEW_EMAIL, PASSWORD)
      await waitForAllJobs(database, 'send-email-confirmation')
      await query('delete from pgboss.job')

      const body = await confirm(token)

      expect(body).toMatchObject(TAKEN)
      expect(await me()).toEqual({
        data: { me: { email: EMAIL, emailConfirmedAt: null } },
      })
      expect(await findLetters()).toEqual([])
    })

    test('allows 5 confirmations in 5 minutes', async () => {
      jest.restoreAllMocks()

      for (let call = 0; call < 5; call += 1) await confirm(TOKEN)

      expect(await confirm(TOKEN)).toMatchObject({
        errors: [
          { extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } },
        ],
      })
    })
  })
})
