import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { setRole } from '@tests/support/utils/products.utils'

const LIST = `query ($input: NewsletterSubscriptionsInput!) {
  newsletterSubscriptions(input: $input) {
    total
    items { email }
  }
}`

const EMAILS = [
  'nina@example.com',
  'anina_b@shop.test',
  'sam@example.com',
  'percent%@example.com',
]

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

describe('the search of the newsletter', () => {
  let app: INestApplication
  let cookie: string

  beforeAll(async () => {
    acceptCaptcha()

    app = await createTestApp()

    const database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerCustomer(app, 'staff@example.com', 'secret123')

    await setRole(app, 'ADMIN')

    for (const email of EMAILS) {
      await database.db.$client.query(
        'insert into newsletter_subscriptions (email) values ($1)',
        [email],
      )
    }

    jest.restoreAllMocks()
  })

  afterAll(() => app.close())

  function list(input: object): Promise<unknown> {
    return askAs(app, cookie, LIST, { input })
  }

  test.each([
    ['nina', ['anina_b@shop.test', 'nina@example.com']],
    ['  NINA@Example ', ['nina@example.com']],
    ['%', ['percent%@example.com']],
    ['_', ['anina_b@shop.test']],
    ['nobody', []],
  ])('finds by a part of the address: %j', async (search, emails) => {
    expect(await list({ search })).toEqual(page(emails.length, ...emails))
  })

  test.each([null, '', '  '])('gives all for %j', async (search) => {
    expect(await list({ search })).toMatchObject({
      data: { newsletterSubscriptions: { total: 4 } },
    })
  })

  test('counts what was found across the pages', async () => {
    expect(await list({ search: 'example', page: 2, pageSize: 2 })).toEqual(
      page(3, 'nina@example.com'),
    )
  })

  test('refuses a search longer than an address', async () => {
    expect(await list({ search: 'a'.repeat(255) })).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED' } }],
    })
  })
})
