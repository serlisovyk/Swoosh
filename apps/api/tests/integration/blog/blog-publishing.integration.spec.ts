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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const ARTICLE_FIELDS = 'id title slug summary topic text publishedAt'

const CREATE = `mutation ($input: ArticleInput!) {
  createArticle(input: $input) { ${ARTICLE_FIELDS} }
}`

const UPDATE = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { ${ARTICLE_FIELDS} }
}`

const SIZES = {
  title: 'How to choose a size',
  slug: 'sizes',
  summary: 'A short guide to sizes',
  topic: 'TIPS',
  text: '  # Sizes\n\n<script>alert(1)</script> [x](javascript:alert(1))\n',
}

const PUBLISH = `mutation ($id: ID!, $input: PublishArticleInput!) {
  publishArticle(id: $id, input: $input) { publishedAt }
}`

const WITHDRAW = `mutation ($id: ID!) {
  withdrawArticle(id: $id) { publishedAt }
}`

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('publishing of an article', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    acceptCaptcha()

    cookie = await registerCustomer(app, 'author@example.com', 'secret123')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from articles')
    await changeRole('ADMIN')
  })

  afterAll(async () => {
    await app.close()
  })

  async function changeRole(role: string): Promise<void> {
    await database.db.$client.query('update users set role = $1', [role])
  }

  function ask(query: string, variables?: object): Promise<unknown> {
    return askAs(app, cookie, query, variables)
  }

  async function create(input: typeof SIZES): Promise<string> {
    await ask(CREATE, { input })

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from articles where slug = $1',
      [input.slug],
    )

    return rows[0]?.id ?? ''
  }

  test('publishes now, moves the date and withdraws', async () => {
    const id = await create(SIZES)
    const before = Date.now()

    await ask(PUBLISH, { id, input: {} })

    const { rows } = await database.db.$client.query<{ published_at: Date }>(
      'select published_at from articles',
    )
    const publishedAt = rows[0]?.published_at.getTime()

    expect(publishedAt).toBeGreaterThanOrEqual(before)
    expect(publishedAt).toBeLessThanOrEqual(Date.now())
    expect(
      await ask(PUBLISH, {
        id,
        input: { publishedAt: '2099-01-01T12:00:00+03:00' },
      }),
    ).toEqual({
      data: { publishArticle: { publishedAt: '2099-01-01T09:00:00.000Z' } },
    })
    expect(await ask(WITHDRAW, { id })).toEqual({
      data: { withdrawArticle: { publishedAt: null } },
    })
  })

  test('keeps the date of a published article that changes', async () => {
    const id = await create(SIZES)
    const input = { publishedAt: '2020-05-01T00:00:00.000Z' }

    await ask(PUBLISH, { id, input })

    expect(await ask(UPDATE, { id, input: { title: 'New' } })).toHaveProperty(
      'data.updateArticle.publishedAt',
      input.publishedAt,
    )
    expect(await ask(PUBLISH, { id, input: {} })).toEqual({
      data: { publishArticle: input },
    })
  })

  test('publishes a scheduled article now', async () => {
    const id = await create(SIZES)
    const input = { publishedAt: '2099-01-01T00:00:00.000Z' }

    await ask(PUBLISH, { id, input })

    const before = Date.now()

    await ask(PUBLISH, { id, input: {} })

    const { rows } = await database.db.$client.query<{ published_at: Date }>(
      'select published_at from articles',
    )
    const publishedAt = rows[0]?.published_at.getTime()

    expect(publishedAt).toBeGreaterThanOrEqual(before)
    expect(publishedAt).toBeLessThanOrEqual(Date.now())
  })

  test('refuses a date that is not one', async () => {
    const id = await create(SIZES)

    const input = { publishedAt: 'tomorrow' }

    expect(await ask(PUBLISH, { id, input })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test.each(['-000001-01-01T00:00:00Z', '2101-01-01T00:00:00Z'])(
    'refuses the date %s',
    async (publishedAt) => {
      const id = await create(SIZES)

      expect(await ask(PUBLISH, { id, input: { publishedAt } })).toMatchObject(
        refusal({
          code: 'VALIDATION_FAILED',
          fields: { publishedAt: 'INVALID' },
        }),
      )
    },
  )
})
