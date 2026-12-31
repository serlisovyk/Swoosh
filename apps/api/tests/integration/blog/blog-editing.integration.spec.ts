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
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import {
  ARTICLE_FIELDS,
  CREATE_ARTICLE,
  UPDATE_ARTICLE,
  DELETE_ARTICLE,
  PUBLISH_ARTICLE,
  WITHDRAW_ARTICLE,
  ADMIN_ARTICLES,
  SIZES_ARTICLE,
} from '@tests/support/utils/articles.constants'
import { createArticle } from '@tests/support/utils/articles.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { registerAdmin, setRole } from '@tests/support/utils/products.utils'

const ADMIN_ARTICLE = `query ($id: ID!) {
  adminArticle(id: $id) { ${ARTICLE_FIELDS} }
}`

const CARE = { ...SIZES_ARTICLE, title: 'Care', slug: 'care' }

describe('editing of the blog', () => {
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

  afterAll(() => app.close())

  function ask(query: string, variables?: object): Promise<unknown> {
    return askAs(app, cookie, query, variables)
  }

  function create(input: typeof SIZES_ARTICLE): Promise<string> {
    return createArticle(app, cookie, input)
  }

  function findAll(input: object = {}): Promise<unknown> {
    return ask(ADMIN_ARTICLES, { input })
  }

  test('creates a draft and keeps the text as it was written', async () => {
    const draft = {
      id: expect.any(String),
      ...SIZES_ARTICLE,
      publishedAt: null,
    }

    expect(await ask(CREATE_ARTICLE, { input: SIZES_ARTICLE })).toEqual({
      data: { createArticle: draft },
    })

    const id = await create(SIZES_ARTICLE)

    expect(await ask(ADMIN_ARTICLE, { id })).toEqual({
      data: { adminArticle: draft },
    })
  })

  test('moves an article to another topic', async () => {
    const id = await create(SIZES_ARTICLE)

    const input = { topic: 'REVIEWS' }

    expect(await ask(UPDATE_ARTICLE, { id, input })).toHaveProperty(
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
    expect(
      await ask(CREATE_ARTICLE, { input: { ...SIZES_ARTICLE, topic } }),
    ).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
    expect(await findAll()).toHaveProperty('data.adminArticles.total', 0)
  })

  test('changes only what was sent and deletes', async () => {
    const id = await create(SIZES_ARTICLE)

    await create(CARE)

    expect(
      await ask(UPDATE_ARTICLE, { id, input: { title: ' New ' } }),
    ).toEqual({
      data: {
        updateArticle: {
          id,
          ...SIZES_ARTICLE,
          title: 'New',
          publishedAt: null,
        },
      },
    })
    expect(await ask(UPDATE_ARTICLE, { id, input: {} })).toHaveProperty(
      'data.updateArticle.title',
      'New',
    )
    expect(await ask(DELETE_ARTICLE, { id })).toEqual({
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
    const older = await create(SIZES_ARTICLE)
    const newer = await create(CARE)

    const later = { publishedAt: '2099-01-01T00:00:00.000Z' }
    const earlier = { publishedAt: '2020-01-01T00:00:00.000Z' }

    await ask(PUBLISH_ARTICLE, { id: older, input: later })
    await ask(PUBLISH_ARTICLE, { id: newer, input: earlier })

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

    const id = await create({ ...SIZES_ARTICLE, text })

    expect(await ask(ADMIN_ARTICLE, { id })).toHaveProperty(
      'data.adminArticle.text',
      text,
    )
  })

  test('refuses a taken slug, also between two requests at once', async () => {
    const taken = refusal('VALIDATION_FAILED', { slug: 'TAKEN' })

    const answers = await Promise.all([
      ask(CREATE_ARTICLE, { input: SIZES_ARTICLE }),
      ask(CREATE_ARTICLE, { input: { ...CARE, slug: 'sizes' } }),
    ])

    expect(JSON.stringify(answers)).toContain('"fields":{"slug":"TAKEN"}')

    const id = await create(CARE)

    expect(
      await ask(UPDATE_ARTICLE, { id, input: { slug: 'sizes' } }),
    ).toMatchObject(taken)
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
    const refused = refusal('VALIDATION_FAILED', fields)

    expect(
      await ask(CREATE_ARTICLE, { input: { ...SIZES_ARTICLE, ...change } }),
    ).toMatchObject(refused)

    const id = await create(CARE)

    expect(await ask(UPDATE_ARTICLE, { id, input: change })).toMatchObject(
      refused,
    )
  })

  test.each(['title', 'slug', 'summary', 'topic', 'text'])(
    'refuses null as the new %s',
    async (field) => {
      const id = await create(SIZES_ARTICLE)

      expect(
        await ask(UPDATE_ARTICLE, { id, input: { [field]: null } }),
      ).toMatchObject(refusal('VALIDATION_FAILED', { [field]: 'REQUIRED' }))
    },
  )

  test.each([
    ['read', ADMIN_ARTICLE, {}],
    ['changed', UPDATE_ARTICLE, { input: {} }],
    ['deleted', DELETE_ARTICLE, {}],
    ['published', PUBLISH_ARTICLE, { input: {} }],
    ['withdrawn', WITHDRAW_ARTICLE, {}],
  ])('says that there is no article to be %s', async (_, query, variables) => {
    expect(await ask(query, { id: UNKNOWN_ID, ...variables })).toMatchObject(
      refusal('NOT_FOUND'),
    )
    expect(await ask(query, { id: 'sizes', ...variables })).toMatchObject(
      refusal('BAD_REQUEST'),
    )
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a user', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('lets %s change nothing', async (_, role, code) => {
    const id = await create(SIZES_ARTICLE)

    if (role) await setRole(app, role)

    const headers = role ? { cookie } : undefined

    for (const [query, variables] of [
      [CREATE_ARTICLE, { input: CARE }],
      [UPDATE_ARTICLE, { id, input: { title: 'x' } }],
      [DELETE_ARTICLE, { id }],
      [PUBLISH_ARTICLE, { id, input: {} }],
      [WITHDRAW_ARTICLE, { id }],
    ] as const) {
      const response = await postQuery(app, query, variables, headers)

      expect(await response.json()).toMatchObject(refusal(code))
    }

    await setRole(app, 'ADMIN')

    expect(await findAll()).toMatchObject({
      data: { adminArticles: { items: [{ publishedAt: null }], total: 1 } },
    })
  })

  test.each([
    ['a guest', ''],
    ['a user', 'USER'],
    ['a manager', 'MANAGER'],
  ])('shows %s the drafts with their text', async (_, role) => {
    const id = await create(SIZES_ARTICLE)

    if (role) await setRole(app, role)

    const headers = role ? { cookie } : undefined
    const variables = { input: {} }
    const response = await postQuery(app, ADMIN_ARTICLES, variables, headers)
    const article = await postQuery(app, ADMIN_ARTICLE, { id }, headers)

    expect(await article.json()).toHaveProperty(
      'data.adminArticle.text',
      SIZES_ARTICLE.text,
    )
    expect(await response.json()).toEqual({
      data: {
        adminArticles: {
          items: [{ slug: SIZES_ARTICLE.slug, publishedAt: null }],
          total: 1,
        },
      },
    })
  })
})
