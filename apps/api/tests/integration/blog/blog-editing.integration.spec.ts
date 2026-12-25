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
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const ARTICLE_FIELDS = 'id title slug summary topic text publishedAt'

const CREATE = `mutation ($input: ArticleInput!) {
  createArticle(input: $input) { ${ARTICLE_FIELDS} }
}`

const UPDATE = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { ${ARTICLE_FIELDS} }
}`

const DELETE = 'mutation ($id: ID!) { deleteArticle(id: $id) }'

const ADMIN_ARTICLE = `query ($id: ID!) {
  adminArticle(id: $id) { ${ARTICLE_FIELDS} }
}`

const ADMIN_ARTICLES = `query ($input: ArticlesInput!) {
  adminArticles(input: $input) { items { slug publishedAt } total }
}`

const SIZES = {
  title: 'How to choose a size',
  slug: 'sizes',
  summary: 'A short guide to sizes',
  topic: 'TIPS',
  text: '  # Sizes\n\n<script>alert(1)</script> [x](javascript:alert(1))\n',
}

const CARE = { ...SIZES, title: 'Care', slug: 'care' }

const PUBLISH = `mutation ($id: ID!, $input: PublishArticleInput!) {
  publishArticle(id: $id, input: $input) { publishedAt }
}`

const WITHDRAW = `mutation ($id: ID!) {
  withdrawArticle(id: $id) { publishedAt }
}`

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

describe('editing of the blog', () => {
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

  function findAll(input: object = {}): Promise<unknown> {
    return ask(ADMIN_ARTICLES, { input })
  }

  test('creates a draft and keeps the text as it was written', async () => {
    const draft = { id: expect.any(String), ...SIZES, publishedAt: null }

    expect(await ask(CREATE, { input: SIZES })).toEqual({
      data: { createArticle: draft },
    })

    const id = await create(SIZES)

    expect(await ask(ADMIN_ARTICLE, { id })).toEqual({
      data: { adminArticle: draft },
    })
  })

  test('moves an article to another topic', async () => {
    const id = await create(SIZES)

    const input = { topic: 'REVIEWS' }

    expect(await ask(UPDATE, { id, input })).toHaveProperty(
      'data.updateArticle.topic',
      'REVIEWS',
    )
    expect(await ask(ADMIN_ARTICLE, { id })).toHaveProperty(
      'data.adminArticle.topic',
      'REVIEWS',
    )
  })

  test.each([
    ['no topic', undefined],
    ['an unknown topic', 'SALES'],
  ])('refuses a new article with %s', async (_, topic) => {
    expect(await ask(CREATE, { input: { ...SIZES, topic } })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
    expect(await findAll()).toHaveProperty('data.adminArticles.total', 0)
  })

  test('changes only what was sent and deletes', async () => {
    const id = await create(SIZES)

    await create(CARE)

    expect(await ask(UPDATE, { id, input: { title: ' New ' } })).toEqual({
      data: {
        updateArticle: {
          id,
          ...SIZES,
          title: 'New',
          publishedAt: null,
        },
      },
    })
    expect(await ask(UPDATE, { id, input: {} })).toHaveProperty(
      'data.updateArticle.title',
      'New',
    )
    expect(await ask(DELETE, { id })).toEqual({
      data: { deleteArticle: true },
    })
    expect(await findAll()).toEqual({
      data: {
        adminArticles: {
          items: [{ slug: 'care', publishedAt: null }],
          total: 1,
        },
      },
    })
  })

  test('lists all articles in pages, the newest created first', async () => {
    const older = await create(SIZES)
    const newer = await create(CARE)

    const later = { publishedAt: '2099-01-01T00:00:00.000Z' }
    const earlier = { publishedAt: '2020-01-01T00:00:00.000Z' }

    await ask(PUBLISH, { id: older, input: later })
    await ask(PUBLISH, { id: newer, input: earlier })

    expect(await findAll({ page: 1, pageSize: 1 })).toEqual({
      data: {
        adminArticles: {
          items: [{ slug: 'care', ...earlier }],
          total: 2,
        },
      },
    })
    expect(await findAll({ page: 2, pageSize: 1 })).toHaveProperty(
      'data.adminArticles.items.0.slug',
      'sizes',
    )
  })

  test('takes the longest text with letters of two bytes', async () => {
    const text = 'É\n'.repeat(15_000)

    const id = await create({ ...SIZES, text })

    expect(await ask(ADMIN_ARTICLE, { id })).toHaveProperty(
      'data.adminArticle.text',
      text,
    )
  })

  test('refuses a taken slug, also between two requests at once', async () => {
    const taken = refusal({
      code: 'VALIDATION_FAILED',
      fields: { slug: 'TAKEN' },
    })

    const answers = await Promise.all([
      ask(CREATE, { input: SIZES }),
      ask(CREATE, { input: { ...CARE, slug: 'sizes' } }),
    ])

    expect(JSON.stringify(answers)).toContain('"fields":{"slug":"TAKEN"}')

    const id = await create(CARE)

    expect(await ask(UPDATE, { id, input: { slug: 'sizes' } })).toMatchObject(
      taken,
    )
    expect(await findAll()).toHaveProperty('data.adminArticles.total', 2)
  })

  test.each([
    ['an empty title', { title: ' ' }, { title: 'REQUIRED' }],
    ['a long title', { title: 'a'.repeat(151) }, { title: 'TOO_LONG' }],
    ['a wrong slug', { slug: 'Air Max' }, { slug: 'INVALID' }],
    ['a long slug', { slug: 'a'.repeat(101) }, { slug: 'TOO_LONG' }],
    ['an empty summary', { summary: ' ' }, { summary: 'REQUIRED' }],
    ['a long summary', { summary: 'a'.repeat(301) }, { summary: 'TOO_LONG' }],
    ['a blank text', { text: ' \n ' }, { text: 'INVALID' }],
    ['a long text', { text: 'é'.repeat(30_001) }, { text: 'TOO_LONG' }],
  ])('refuses %s', async (_, change, fields) => {
    const refused = refusal({ code: 'VALIDATION_FAILED', fields })

    expect(await ask(CREATE, { input: { ...SIZES, ...change } })).toMatchObject(
      refused,
    )

    const id = await create(CARE)

    expect(await ask(UPDATE, { id, input: change })).toMatchObject(refused)
  })

  test.each(['title', 'slug', 'summary', 'topic', 'text'])(
    'refuses null as the new %s',
    async (field) => {
      const id = await create(SIZES)

      expect(await ask(UPDATE, { id, input: { [field]: null } })).toMatchObject(
        refusal({
          code: 'VALIDATION_FAILED',
          fields: { [field]: 'REQUIRED' },
        }),
      )
    },
  )

  test.each([
    ['read', ADMIN_ARTICLE, {}],
    ['changed', UPDATE, { input: {} }],
    ['deleted', DELETE, {}],
    ['published', PUBLISH, { input: {} }],
    ['withdrawn', WITHDRAW, {}],
  ])('says that there is no article to be %s', async (_, query, variables) => {
    expect(await ask(query, { id: UNKNOWN_ID, ...variables })).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )
    expect(await ask(query, { id: 'sizes', ...variables })).toMatchObject(
      refusal({ code: 'BAD_REQUEST' }),
    )
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('keeps %s away from writing and drafts', async (_, role, code) => {
    const id = await create(SIZES)

    if (role) await changeRole(role)

    const headers = role ? { cookie } : undefined

    for (const [query, variables] of [
      [CREATE, { input: CARE }],
      [UPDATE, { id, input: { title: 'x' } }],
      [DELETE, { id }],
      [PUBLISH, { id, input: {} }],
      [WITHDRAW, { id }],
      [ADMIN_ARTICLE, { id }],
      [ADMIN_ARTICLES, { input: {} }],
    ] as const) {
      const response = await postQuery(app, query, variables, headers)

      expect(await response.json()).toMatchObject(refusal({ code }))
    }

    await changeRole('ADMIN')

    expect(await findAll()).toMatchObject({
      data: { adminArticles: { items: [{ publishedAt: null }], total: 1 } },
    })
  })
})
