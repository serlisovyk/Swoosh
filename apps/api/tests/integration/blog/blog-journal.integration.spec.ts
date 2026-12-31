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
import {
  DELETE_ARTICLE,
  PUBLISH_ARTICLE,
  SIZES_ARTICLE,
  WITHDRAW_ARTICLE,
} from '@tests/support/utils/articles.constants'
import { createArticle } from '@tests/support/utils/articles.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { forgetJournal, readEntries } from '@tests/support/utils/journal.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'

const LATER = '2099-01-01T00:00:00.000Z'
const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000'

describe('journal of articles', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let id: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from articles')
    id = await createArticle(app, admin, SIZES_ARTICLE)
    await forgetJournal(app)
  })

  afterAll(() => app.close())

  function ask(query: string, variables: object): Promise<unknown> {
    return askAs(app, admin, query, variables)
  }

  function publish(publishedAt?: string): Promise<unknown> {
    return ask(PUBLISH_ARTICLE, { id, input: { publishedAt } })
  }

  function entry(action: string): object {
    return {
      id: expect.any(String),
      createdAt: expect.any(String),
      section: 'ARTICLES',
      action,
      subjectId: id,
      subjectName: SIZES_ARTICLE.title,
      author: {
        id: expect.any(String),
        name: expect.any(String),
        role: 'ADMIN',
      },
      changes: [],
    }
  }

  test('writes the publication of a draft and its withdrawal', async () => {
    await publish()
    await ask(WITHDRAW_ARTICLE, { id })

    expect(await readEntries(app, admin)).toEqual([
      entry('ARTICLE_WITHDRAWN'),
      entry('ARTICLE_PUBLISHED'),
    ])
  })

  test('writes a later publication and the one that replaces it', async () => {
    await publish(LATER)
    await publish()

    expect(await readEntries(app, admin)).toEqual([
      entry('ARTICLE_PUBLISHED'),
      entry('ARTICLE_PUBLISHED'),
    ])
  })

  test('writes a new date of a published article', async () => {
    await publish()
    await forgetJournal(app)
    await publish(LATER)

    expect(await readEntries(app, admin)).toEqual([entry('ARTICLE_PUBLISHED')])
  })

  test('writes the withdrawal of a scheduled article', async () => {
    await publish(LATER)
    await forgetJournal(app)
    await ask(WITHDRAW_ARTICLE, { id })

    expect(await readEntries(app, admin)).toEqual([entry('ARTICLE_WITHDRAWN')])
  })

  test('writes nothing when a published article is published again', async () => {
    await publish()
    await forgetJournal(app)

    expect(await publish()).toHaveProperty('data.publishArticle.publishedAt')
    expect(await readEntries(app, admin)).toEqual([])
  })

  test('writes nothing when a draft is withdrawn', async () => {
    expect(await ask(WITHDRAW_ARTICLE, { id })).toEqual({
      data: { withdrawArticle: { publishedAt: null } },
    })
    expect(await readEntries(app, admin)).toEqual([])
  })

  test('writes one entry when two publish at the same moment', async () => {
    await Promise.all([publish(), publish()])

    expect(await readEntries(app, admin)).toEqual([entry('ARTICLE_PUBLISHED')])
  })

  test('writes the deletion with the title', async () => {
    await ask(DELETE_ARTICLE, { id })

    expect(await readEntries(app, admin)).toEqual([entry('ARTICLE_DELETED')])
  })

  test.each([PUBLISH_ARTICLE, WITHDRAW_ARTICLE, DELETE_ARTICLE])(
    'writes nothing about an article that is not there',
    async (query) => {
      const variables = { id: UNKNOWN_ID, input: {} }

      expect(await ask(query, variables)).toMatchObject(refusal('NOT_FOUND'))
      expect(await readEntries(app, admin)).toEqual([])
    },
  )

  test('leaves no entry when a deletion fails', async () => {
    await database.db.$client.query(
      `create function refuse_deletion() returns trigger language plpgsql
       as $$ begin raise exception 'no'; end $$`,
    )
    await database.db.$client.query(
      `create trigger refuse_deletion before delete on articles
       for each row execute function refuse_deletion()`,
    )

    expect(await ask(DELETE_ARTICLE, { id })).toHaveProperty('errors')

    await database.db.$client.query('drop trigger refuse_deletion on articles')
    await database.db.$client.query('drop function refuse_deletion')

    expect(await readEntries(app, admin)).toEqual([])
  })
})
