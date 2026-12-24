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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import {
  createTestApp,
  postQuery,
  sendQuery,
} from '@tests/support/utils/app.utils'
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

const ARTICLES = `query ($input: ArticlesInput!) {
  articles(input: $input) { items { slug publishedAt } total }
}`

const ARTICLE = `query ($slug: String!) {
  article(slug: $slug) { ${ARTICLE_FIELDS} }
}`

const TOPICS = '{ articleTopics { topic count } }'

const MOMENT = '2030-01-01T12:00:00.000Z'

const PAST = '2020-01-01T00:00:00.000Z'

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

function setClock(moment: number): void {
  jest.useFakeTimers({
    now: moment,
    doNotFake: [
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
    ],
  })
}

describe('blog', () => {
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

  afterEach(() => {
    jest.useRealTimers()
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

  async function insert(
    slug: string,
    publishedAt: string | null,
    topic = 'ARTICLES',
  ) {
    await database.db.$client.query(
      `insert into articles (title, slug, summary, text, published_at, topic)
       values ('Title', $1, 'Summary', 'Text', $2, $3)`,
      [slug, publishedAt, topic],
    )
  }

  function findPublished(input: object = {}): Promise<unknown> {
    return sendQuery(app, ARTICLES, { input })
  }

  function findBySlug(slug: string): Promise<unknown> {
    return sendQuery(app, ARTICLE, { slug })
  }

  test('shows a published article to a guest', async () => {
    const id = await create(SIZES)

    const input = { publishedAt: '2020-05-01T00:00:00.000Z' }

    await ask(PUBLISH, { id, input })

    expect(await findBySlug('sizes')).toEqual({
      data: {
        article: { id, ...SIZES, publishedAt: '2020-05-01T00:00:00.000Z' },
      },
    })
    expect(await findPublished()).toEqual({
      data: {
        articles: {
          items: [{ slug: 'sizes', publishedAt: '2020-05-01T00:00:00.000Z' }],
          total: 1,
        },
      },
    })
  })

  test.each([
    ['a draft', null],
    ['a scheduled article', '2099-01-01T00:00:00.000Z'],
  ])('answers %s like one that does not exist', async (_, publishedAt) => {
    await insert('sizes', publishedAt)

    const missing = refusal({ code: 'NOT_FOUND' })

    expect(await findBySlug('unknown')).toMatchObject(missing)
    expect(await findBySlug('sizes')).toEqual(await findBySlug('unknown'))
    expect(await ask(ARTICLE, { slug: 'sizes' })).toMatchObject(missing)
    expect(await findPublished()).toEqual({
      data: { articles: { items: [], total: 0 } },
    })
  })

  test('shows a scheduled article from its moment on', async () => {
    await insert('sizes', MOMENT)

    setClock(Date.parse(MOMENT) - 1)

    expect(await findBySlug('sizes')).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )
    expect(await findPublished()).toHaveProperty('data.articles.total', 0)

    jest.setSystemTime(Date.parse(MOMENT))

    expect(await findBySlug('sizes')).toHaveProperty(
      'data.article.publishedAt',
      MOMENT,
    )
    expect(await findPublished()).toHaveProperty('data.articles.total', 1)
  })

  test('pages the newest publication first, equal dates by id', async () => {
    await insert('old', '2020-01-01T00:00:00Z')
    await insert('first-twin', '2021-01-01T00:00:00Z')
    await insert('second-twin', '2021-01-01T00:00:00Z')

    const { rows } = await database.db.$client.query<{ slug: string }>(
      'select slug from articles order by published_at desc, id desc',
    )

    expect(rows.at(-1)?.slug).toBe('old')

    for (const [index, { slug }] of rows.entries()) {
      const answer = await findPublished({ page: index + 1, pageSize: 1 })

      expect(answer).toHaveProperty('data.articles.total', 3)
      expect(answer).toHaveProperty('data.articles.items.0.slug', slug)
    }
  })

  test('narrows both lists to one topic', async () => {
    await insert('sizes', PAST, 'TIPS')
    await insert('care', PAST, 'TIPS')
    await insert('drop', PAST, 'NEWS')
    await insert('draft', null, 'TIPS')

    const input = { topic: 'TIPS', pageSize: 1 }

    expect(await findPublished(input)).toHaveProperty('data.articles.total', 2)
    expect(await findPublished({ topic: 'NEWS' })).toEqual({
      data: {
        articles: { items: [{ slug: 'drop', publishedAt: PAST }], total: 1 },
      },
    })
    expect(await findAll(input)).toHaveProperty('data.adminArticles.total', 3)
    expect(await findPublished({ topic: null })).toHaveProperty(
      'data.articles.total',
      3,
    )
  })

  test.each([ARTICLES, ADMIN_ARTICLES])(
    'refuses a list of an unknown topic',
    async (query) => {
      const input = { topic: 'SALES' }

      expect(await ask(query, { input })).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
    },
  )

  test('counts the published articles of every topic', async () => {
    await insert('sizes', PAST, 'TIPS')
    await insert('care', PAST, 'TIPS')
    await insert('drop', PAST, 'NEWS')
    await insert('draft', null, 'TIPS')
    await insert('later', '2099-01-01T00:00:00.000Z', 'REVIEWS')

    expect(await sendQuery(app, TOPICS)).toEqual({
      data: {
        articleTopics: [
          { topic: 'NEWS', count: 1 },
          { topic: 'ARTICLES', count: 0 },
          { topic: 'TIPS', count: 2 },
          { topic: 'REVIEWS', count: 0 },
        ],
      },
    })
  })

  test('gives no text in the list', async () => {
    expect(
      await sendQuery(app, '{ articles(input: {}) { items { text } } }'),
    ).toMatchObject({ errors: [{ extensions: { code: 'BAD_REQUEST' } }] })
  })

  test.each([
    ['of a wrong format', 'Air Max'],
    ['that is too long', 'a'.repeat(101)],
  ])('refuses a slug %s', async (_, slug) => {
    expect(await findBySlug(slug)).toMatchObject(
      refusal({ code: 'VALIDATION_FAILED' }),
    )
  })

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
