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
import { ARTICLE_PHOTOS_JOB } from '@tests/support/utils/article-photos.constants'
import {
  CREATE_WHOLE_ARTICLE,
  UPDATE_WHOLE_ARTICLE,
} from '@tests/support/utils/article-writing.constants'
import { SIZES_ARTICLE } from '@tests/support/utils/articles.constants'
import { createArticle } from '@tests/support/utils/articles.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { forgetJournal, readEntries } from '@tests/support/utils/journal.utils'
import { findFileStates } from '@tests/support/utils/photo-answers.utils'
import { uploadPhoto } from '@tests/support/utils/photos.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { registerAdmin } from '@tests/support/utils/products.utils'

const ARTICLES = `query {
  adminArticles(input: {}) { total }
}`

describe('writing of an article in one request', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)
    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from articles')
    await database.db.$client.query('delete from files')
    await database.db.$client.query('delete from pgboss.job')
    await forgetJournal(app)
  })

  afterAll(async () => {
    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function ask(query: string, variables?: object): Promise<unknown> {
    return askAs(app, cookie, query, variables)
  }

  async function findActions(): Promise<string[]> {
    const entries = await readEntries(app, cookie)

    return entries.map(({ action }) => action).toSorted()
  }

  test('creates an article with its cover and photos', async () => {
    const cover = await uploadPhoto(app)
    const photo = await uploadPhoto(app)

    const input = {
      ...SIZES_ARTICLE,
      cover: { fileId: cover, alt: 'A cover' },
      photos: [{ fileId: photo, alt: 'A shoe' }],
    }

    expect(await ask(CREATE_WHOLE_ARTICLE, { input })).toMatchObject({
      data: {
        createArticle: {
          publishedAt: null,
          cover: { fileId: cover, alt: 'A cover' },
          photos: [{ fileId: photo, alt: 'A shoe' }],
        },
      },
    })
    expect(await findFileStates(app)).toEqual({
      [cover]: 'USED',
      [photo]: 'USED',
    })

    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)
  })

  test('publishes a new article when asked', async () => {
    const input = { ...SIZES_ARTICLE, publish: true }

    expect(await ask(CREATE_WHOLE_ARTICLE, { input })).toHaveProperty(
      'data.createArticle.publishedAt',
      expect.any(String),
    )
    expect(await findActions()).toContain('ARTICLE_PUBLISHED')
  })

  test('publishes with the change that asks for it, once', async () => {
    const id = await createArticle(app, cookie, SIZES_ARTICLE)

    const input = { title: 'New', publish: true }

    const published = await ask(UPDATE_WHOLE_ARTICLE, { id, input })

    expect(published).toHaveProperty(
      'data.updateArticle.publishedAt',
      expect.any(String),
    )

    await forgetJournal(app)

    expect(await ask(UPDATE_WHOLE_ARTICLE, { id, input })).toEqual(published)
    expect(await findActions()).toEqual([])
  })

  test('saves nothing of a new article when a photo fails', async () => {
    const cover = await uploadPhoto(app)

    const input = {
      ...SIZES_ARTICLE,
      publish: true,
      cover: { fileId: cover, alt: 'A cover' },
      photos: [{ fileId: UNKNOWN_ID, alt: 'A shoe' }],
    }

    expect(await ask(CREATE_WHOLE_ARTICLE, { input })).toMatchObject(
      refusal('NOT_FOUND'),
    )
    expect(await ask(ARTICLES)).toEqual({
      data: { adminArticles: { total: 0 } },
    })
    expect(await findFileStates(app)).toEqual({ [cover]: 'READY' })
    expect(await findActions()).toEqual([])
  })

  test('neither changes nor publishes when a photo fails', async () => {
    const id = await createArticle(app, cookie, SIZES_ARTICLE)

    await forgetJournal(app)

    const input = {
      title: 'New',
      publish: true,
      photos: [{ fileId: UNKNOWN_ID, alt: 'A shoe' }],
    }

    expect(await ask(UPDATE_WHOLE_ARTICLE, { id, input })).toMatchObject(
      refusal('NOT_FOUND'),
    )
    expect(await ask(UPDATE_WHOLE_ARTICLE, { id, input: {} })).toMatchObject({
      data: {
        updateArticle: { title: SIZES_ARTICLE.title, publishedAt: null },
      },
    })
    expect(await findActions()).toEqual([])
  })
})
