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
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const ARTICLE_FIELDS = 'id title slug summary topic text publishedAt'

const CREATE = `mutation ($input: ArticleInput!) {
  createArticle(input: $input) { ${ARTICLE_FIELDS} }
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

const PUBLISH = `mutation ($id: ID!, $input: PublishArticleInput!) {
  publishArticle(id: $id, input: $input) { publishedAt }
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

describe('reading of the blog', () => {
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
})
