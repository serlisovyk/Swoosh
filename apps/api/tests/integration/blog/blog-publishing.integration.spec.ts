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
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import {
  UPDATE_ARTICLE,
  PUBLISH_ARTICLE,
  WITHDRAW_ARTICLE,
  SIZES_ARTICLE,
} from '@tests/support/utils/articles.constants'
import { createArticle } from '@tests/support/utils/articles.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { registerAdmin, setRole } from '@tests/support/utils/products.utils'

describe('publishing of an article', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from articles')
    await setRole(app, 'ADMIN')
  })

  afterAll(async () => {
    await app.close()
  })

  function ask(query: string, variables?: object): Promise<unknown> {
    return askAs(app, cookie, query, variables)
  }

  function create(input: typeof SIZES_ARTICLE): Promise<string> {
    return createArticle(app, cookie, input)
  }

  test('publishes now, moves the date and withdraws', async () => {
    const id = await create(SIZES_ARTICLE)
    const before = Date.now()

    await ask(PUBLISH_ARTICLE, { id, input: {} })

    const { rows } = await database.db.$client.query<{ published_at: Date }>(
      'select published_at from articles',
    )
    const publishedAt = rows[0]?.published_at.getTime()

    expect(publishedAt).toBeGreaterThanOrEqual(before)
    expect(publishedAt).toBeLessThanOrEqual(Date.now())
    expect(
      await ask(PUBLISH_ARTICLE, {
        id,
        input: { publishedAt: '2099-01-01T12:00:00+03:00' },
      }),
    ).toEqual({
      data: { publishArticle: { publishedAt: '2099-01-01T09:00:00.000Z' } },
    })
    expect(await ask(WITHDRAW_ARTICLE, { id })).toEqual({
      data: { withdrawArticle: { publishedAt: null } },
    })
  })

  test('keeps the date of a published article that changes', async () => {
    const id = await create(SIZES_ARTICLE)
    const input = { publishedAt: '2020-05-01T00:00:00.000Z' }

    await ask(PUBLISH_ARTICLE, { id, input })

    expect(
      await ask(UPDATE_ARTICLE, { id, input: { title: 'New' } }),
    ).toHaveProperty('data.updateArticle.publishedAt', input.publishedAt)
    expect(await ask(PUBLISH_ARTICLE, { id, input: {} })).toEqual({
      data: { publishArticle: input },
    })
  })

  test('publishes a scheduled article now', async () => {
    const id = await create(SIZES_ARTICLE)
    const input = { publishedAt: '2099-01-01T00:00:00.000Z' }

    await ask(PUBLISH_ARTICLE, { id, input })

    const before = Date.now()

    await ask(PUBLISH_ARTICLE, { id, input: {} })

    const { rows } = await database.db.$client.query<{ published_at: Date }>(
      'select published_at from articles',
    )
    const publishedAt = rows[0]?.published_at.getTime()

    expect(publishedAt).toBeGreaterThanOrEqual(before)
    expect(publishedAt).toBeLessThanOrEqual(Date.now())
  })

  test('refuses a date that is not one', async () => {
    const id = await create(SIZES_ARTICLE)

    const input = { publishedAt: 'tomorrow' }

    expect(await ask(PUBLISH_ARTICLE, { id, input })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test.each(['-000001-01-01T00:00:00Z', '2101-01-01T00:00:00Z'])(
    'refuses the date %s',
    async (publishedAt) => {
      const id = await create(SIZES_ARTICLE)

      expect(
        await ask(PUBLISH_ARTICLE, { id, input: { publishedAt } }),
      ).toMatchObject(refusal('VALIDATION_FAILED', { publishedAt: 'INVALID' }))
    },
  )
})
