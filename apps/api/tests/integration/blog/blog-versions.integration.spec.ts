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
import { SIZES_ARTICLE } from '@tests/support/utils/articles.constants'
import { createArticle } from '@tests/support/utils/articles.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { forgetJournal, readEntries } from '@tests/support/utils/journal.utils'
import { uploadPhoto } from '@tests/support/utils/photos.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'

const UPDATE = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { version }
}`

const PUBLISH = `mutation ($id: ID!) {
  publishArticle(id: $id, input: {}) { version }
}`

function fact(field: string): object {
  return { field, detail: null, before: null, after: null }
}

function value(field: string, before: string, after: string): object {
  return { field, detail: null, before, after }
}

describe('versions and journal of an edited article', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let id: string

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
    id = await createArticle(app, cookie, SIZES_ARTICLE)
  })

  afterAll(async () => {
    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function update(input: object): Promise<unknown> {
    return askAs(app, cookie, UPDATE, { id, input })
  }

  async function findChanges() {
    const entries = await readEntries(app, cookie)

    return entries.map(({ action, subjectName, changes }) => ({
      action,
      subjectName,
      changes,
    }))
  }

  test('writes that an article was created, without changes', async () => {
    expect(await findChanges()).toEqual([
      {
        action: 'ARTICLE_CREATED',
        subjectName: SIZES_ARTICLE.title,
        changes: [],
      },
    ])
  })

  test('grows the version with each change, one of the list too', async () => {
    expect(await update({ title: 'New', version: 1 })).toEqual({
      data: { updateArticle: { version: 2 } },
    })
    expect(await askAs(app, cookie, PUBLISH, { id })).toEqual({
      data: { publishArticle: { version: 3 } },
    })
  })

  test('replaces nothing when the article changed since it was read', async () => {
    await update({ title: 'Theirs', version: 1 })
    await forgetJournal(app)

    expect(await update({ title: 'Mine', version: 1 })).toMatchObject(
      refusal('VALIDATION_FAILED', { version: 'CHANGED' }),
    )
    expect(await update({ version: 2 })).toEqual({
      data: { updateArticle: { version: 3 } },
    })
    expect(await findChanges()).toEqual([])
  })

  test('refuses null as a version', async () => {
    expect(await update({ version: null })).toMatchObject(
      refusal('VALIDATION_FAILED', { version: expect.any(String) }),
    )
  })

  test('writes the values that changed and the fact for the rest', async () => {
    await forgetJournal(app)

    await update({
      title: 'New',
      slug: 'new',
      topic: 'NEWS',
      summary: 'Other',
      text: 'Other',
    })

    expect(await findChanges()).toEqual([
      {
        action: 'ARTICLE_CHANGED',
        subjectName: 'New',
        changes: [
          value('TITLE', SIZES_ARTICLE.title, 'New'),
          value('SLUG', SIZES_ARTICLE.slug, 'new'),
          value('TOPIC', 'TIPS', 'NEWS'),
          fact('SUMMARY'),
          fact('TEXT'),
        ],
      },
    ])
  })

  test('tells the cover and the photos of the text apart', async () => {
    const cover = { fileId: await uploadPhoto(app), alt: 'A cover' }
    const photo = { fileId: await uploadPhoto(app), alt: 'A shoe' }

    await forgetJournal(app)
    await update({ cover })
    await update({ photos: [photo] })
    await update({ photos: [{ ...photo, alt: 'A boot' }] })

    const entries = await findChanges()

    expect(entries.map(({ changes }) => changes)).toEqual([
      [fact('PHOTOS')],
      [fact('PHOTOS')],
      [fact('COVER')],
    ])

    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)
  })

  test('writes nothing for a save without a difference', async () => {
    await forgetJournal(app)

    await update({ title: SIZES_ARTICLE.title, text: SIZES_ARTICLE.text })

    expect(await findChanges()).toEqual([])
  })

  test('writes the publication beside the change', async () => {
    await forgetJournal(app)

    await update({ title: 'New', publish: true })

    const entries = await findChanges()

    expect(entries.map(({ action }) => action)).toEqual([
      'ARTICLE_PUBLISHED',
      'ARTICLE_CHANGED',
    ])
  })
})
