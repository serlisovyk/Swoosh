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
import { createTestApp } from '@tests/support/utils/app.utils'
import {
  resetDatabase,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  countSizeObjects,
  uploadPhoto,
} from '@tests/support/utils/photos.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'

const JOB = 'sync-article-photo-sizes'

const PHOTO = 'fileId alt state sizes { url width height }'

const PREVIEW = `id cover { ${PHOTO} }`

const PHOTOS = `${PREVIEW} photos { ${PHOTO} }`

const CREATE = `mutation ($input: ArticleInput!) {
  createArticle(input: $input) { ${PHOTOS} }
}`

const UPDATE = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { ${PHOTOS} }
}`

const DELETE = 'mutation ($id: ID!) { deleteArticle(id: $id) }'

const ADMIN_ARTICLE = `query ($id: ID!) {
  adminArticle(id: $id) { ${PHOTOS} }
}`

interface PhotoAnswer {
  fileId: string
  alt: string
  state: string
  sizes: { url: string; width: number; height: number }[]
}

interface ArticleAnswer {
  data: {
    adminArticle: { cover: PhotoAnswer | null; photos: PhotoAnswer[] }
  }
}

function isArticleAnswer(value: unknown): value is ArticleAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

function toCoverInput(fileId: string, alt = 'A shoe'): object {
  return { cover: { fileId, alt } }
}

describe('removal of photos of articles', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let articleId: string

  beforeAll(async () => {
    const emptyApp = await createTestApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)
    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from articles')
    await database.db.$client.query('delete from files')
    await database.db.$client.query('delete from pgboss.job')

    articleId = await createArticle('sizes')
  })

  afterAll(async () => {
    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function ask(query: string, variables?: object): Promise<unknown> {
    return askAs(app, cookie, query, variables)
  }

  async function createArticle(slug: string): Promise<string> {
    const input = {
      title: 'Title',
      slug,
      summary: 'Summary',
      topic: 'NEWS',
      text: 'Text',
    }

    await ask(CREATE, { input })

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from articles where slug = $1',
      [slug],
    )

    return rows[0]?.id ?? ''
  }

  function update(input: object, id = articleId): Promise<unknown> {
    return ask(UPDATE, { id, input })
  }

  async function findArticle(
    id = articleId,
  ): Promise<ArticleAnswer['data']['adminArticle']> {
    const answer = await ask(ADMIN_ARTICLE, { id })

    if (!isArticleAnswer(answer)) throw new Error('No article in the answer')

    return answer.data.adminArticle
  }

  async function findCover(id = articleId): Promise<PhotoAnswer | null> {
    const { cover } = await findArticle(id)

    return cover
  }

  async function findPhotos(): Promise<PhotoAnswer[]> {
    const { photos } = await findArticle()

    return photos
  }

  async function findFileStates(): Promise<unknown> {
    const { rows } = await database.db.$client.query<{
      id: string
      state: string
    }>('select id, state from files')

    return Object.fromEntries(rows.map(({ id, state }) => [id, state]))
  }

  async function findPhotoIds(id = articleId): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from article_photos where article_id = $1',
      [id],
    )

    return rows.map((row) => row.id)
  }

  test('keeps a photo that stays in the list and removes one that left', async () => {
    const stays = await uploadPhoto(app)
    const leaves = await uploadPhoto(app)
    const main = await uploadPhoto(app)

    await update({
      ...toCoverInput(main),
      photos: [
        { fileId: leaves, alt: 'Leaves' },
        { fileId: stays, alt: 'Stays' },
      ],
    })
    await waitForAllJobs(database, JOB)

    const [removed, kept] = await findPhotos()
    const cover = await findCover()

    await update({ photos: [{ fileId: stays, alt: 'Moved' }] })
    await update({ title: 'New' })
    await waitForAllJobs(database, JOB)

    expect(await findPhotos()).toEqual([{ ...kept, alt: 'Moved' }])
    expect(await findCover()).toEqual(cover)
    expect(await findFileStates()).toEqual({
      [stays]: 'USED',
      [leaves]: 'READY',
      [main]: 'USED',
    })

    const response = await fetch(removed?.sizes[0]?.url ?? '')

    expect(response.ok).toBe(false)

    await update({ photos: [] })
    await waitForAllJobs(database, JOB)

    expect(await findPhotos()).toEqual([])
    expect(await findCover()).toEqual(cover)
  })

  test('replaces and removes the cover with its sizes and file', async () => {
    const old = await uploadPhoto(app)
    const next = await uploadPhoto(app)

    await update(toCoverInput(old))
    await waitForAllJobs(database, JOB)

    const [oldPhotoId = ''] = await findPhotoIds()

    await update(toCoverInput(next))
    await waitForAllJobs(database, JOB)

    expect(await countSizeObjects(app, oldPhotoId)).toBe(0)
    expect(await findCover()).toMatchObject({ fileId: next })
    expect(await findFileStates()).toEqual({ [old]: 'READY', [next]: 'USED' })

    await update({ cover: null })
    await waitForAllJobs(database, JOB)

    expect(await findCover()).toBeNull()
    expect(await findFileStates()).toEqual({ [old]: 'READY', [next]: 'READY' })
  })

  test('leaves no file of a deleted article and keeps those of others', async () => {
    const own = await uploadPhoto(app)
    const other = await uploadPhoto(app)
    const otherId = await createArticle('care')

    const inText = await uploadPhoto(app)

    await update({
      ...toCoverInput(own),
      photos: [{ fileId: inText, alt: 'In the text' }],
    })
    await update(toCoverInput(other), otherId)
    await waitForAllJobs(database, JOB)

    const ownPhotoIds = await findPhotoIds()
    const [otherPhotoId = ''] = await findPhotoIds(otherId)

    expect(await ask(DELETE, { id: articleId })).toEqual({
      data: { deleteArticle: true },
    })

    await waitForAllJobs(database, JOB)

    expect(ownPhotoIds).toHaveLength(2)

    for (const photoId of ownPhotoIds) {
      expect(await countSizeObjects(app, photoId)).toBe(0)
    }

    expect(await countSizeObjects(app, otherPhotoId)).toBe(3)
    expect(await findCover(otherId)).toMatchObject({ state: 'READY' })
    expect(await findFileStates()).toEqual({
      [own]: 'READY',
      [inText]: 'READY',
      [other]: 'USED',
    })
  })

  test('gives back a cover that is set while the article is deleted', async () => {
    const fileId = await uploadPhoto(app)
    const holder = await database.db.$client.connect()

    await holder.query('begin; select from articles for update')

    const edit = update(toCoverInput(fileId))

    await waitForLockWaits(database.db, 1)

    const removal = ask(DELETE, { id: articleId })

    await waitForLockWaits(database.db, 2)
    await holder.query('commit')

    holder.release()

    expect(await edit).toHaveProperty('data.updateArticle.id', articleId)
    expect(await removal).toEqual({ data: { deleteArticle: true } })
    expect(await findFileStates()).toEqual({ [fileId]: 'READY' })

    await waitForAllJobs(database, JOB)
  })

  test('keeps one cover when two edits set it at the same moment', async () => {
    const first = await uploadPhoto(app)
    const second = await uploadPhoto(app)

    await Promise.all([
      update(toCoverInput(first)),
      update(toCoverInput(second)),
    ])

    expect(await findPhotoIds()).toHaveLength(1)

    const { rows } = await database.db.$client.query(
      'select state from files order by state',
    )

    expect(rows).toEqual([{ state: 'READY' }, { state: 'USED' }])

    await waitForAllJobs(database, JOB)
  })
})
