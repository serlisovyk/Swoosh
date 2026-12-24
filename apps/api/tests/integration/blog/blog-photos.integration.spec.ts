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
import { ARTICLE_PHOTOS_MAX } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { IMAGE_TYPE } from '@/modules/platform/uploads/uploads.constants'
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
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

const JOB_TIMEOUT_MS = 30_000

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

const PUBLISH = `mutation ($id: ID!) {
  publishArticle(id: $id, input: {}) { ${PHOTOS} }
}`

const ADMIN_ARTICLE = `query ($id: ID!) {
  adminArticle(id: $id) { ${PHOTOS} }
}`

const ADMIN_ARTICLES = `query {
  adminArticles(input: {}) { items { ${PREVIEW} } }
}`

const ARTICLES = `query {
  articles(input: {}) { items { ${PREVIEW} } total }
}`

const ARTICLE = `query ($slug: String!) {
  article(slug: $slug) { ${PHOTOS} }
}`

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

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

function refusal(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

jest.setTimeout(JOB_TIMEOUT_MS)

describe('photos of articles', () => {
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

  test('has no cover when new', async () => {
    expect(await findCover()).toBeNull()
  })

  test('gives the cover with its sizes in the article and both lists', async () => {
    const fileId = await uploadPhoto(app)

    expect(
      await update(toCoverInput(fileId, '  From the side  ')),
    ).toMatchObject({
      data: {
        updateArticle: {
          cover: { fileId, alt: 'From the side', state: 'PENDING', sizes: [] },
        },
      },
    })
    expect(await findFileStates()).toEqual({ [fileId]: 'USED' })

    await waitForAllJobs(database, JOB)
    await ask(PUBLISH, { id: articleId })

    const ready = await findCover()

    expect(ready?.state).toBe('READY')
    expect(ready?.sizes.map(({ width, height }) => [width, height])).toEqual([
      [360, 720],
      [400, 800],
      [400, 800],
    ])

    const response = await fetch(ready?.sizes[0]?.url ?? '')

    expect(response.headers.get('content-type')).toBe(IMAGE_TYPE.WEBP)

    const preview = { id: articleId, cover: ready }

    expect(await ask(ADMIN_ARTICLES)).toEqual({
      data: { adminArticles: { items: [preview] } },
    })
    expect(await sendQuery(app, ARTICLES)).toEqual({
      data: { articles: { items: [preview], total: 1 } },
    })
    expect(await sendQuery(app, ARTICLE, { slug: 'sizes' })).toEqual({
      data: { article: { ...preview, photos: [] } },
    })
  })

  test('gives the photos of the text in their order with their sizes', async () => {
    const first = await uploadPhoto(app)
    const second = await uploadPhoto(app)

    await update({
      text: `![From above](${second})`,
      photos: [
        { fileId: first, alt: 'From the side' },
        { fileId: second, alt: 'From above' },
      ],
    })
    await waitForAllJobs(database, JOB)
    await ask(PUBLISH, { id: articleId })

    const photos = await findPhotos()

    expect(photos).toMatchObject([
      { fileId: first, alt: 'From the side', state: 'READY' },
      { fileId: second, alt: 'From above', state: 'READY' },
    ])
    expect(photos[0]?.sizes).toHaveLength(3)
    expect(await findCover()).toBeNull()
    expect(await sendQuery(app, ARTICLE, { slug: 'sizes' })).toEqual({
      data: { article: { id: articleId, cover: null, photos } },
    })

    await database.db.$client.query(
      'update article_photos set position = 1 - position',
    )

    expect(await findPhotos()).toEqual([photos[1], photos[0]])
  })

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

  test('takes a file as the cover or as a photo of the text, not both', async () => {
    const fileId = await uploadPhoto(app)
    const photos = [{ fileId, alt: 'A shoe' }]

    const isTaken = refusal({
      code: 'VALIDATION_FAILED',
      fields: { cover: 'TAKEN' },
    })

    expect(await update({ ...toCoverInput(fileId), photos })).toMatchObject(
      isTaken,
    )

    await update(toCoverInput(fileId))

    expect(await update({ photos })).toMatchObject(isTaken)
    expect(await findFileStates()).toEqual({ [fileId]: 'USED' })

    await update({ cover: null, photos })

    expect(await update(toCoverInput(fileId))).toMatchObject(isTaken)

    await waitForAllJobs(database, JOB)
  })

  test('swaps the cover and a photo of the text and keeps their sizes', async () => {
    const first = await uploadPhoto(app)
    const second = await uploadPhoto(app)

    await update({
      ...toCoverInput(first, 'First'),
      photos: [{ fileId: second, alt: 'Second' }],
    })
    await waitForAllJobs(database, JOB)

    const { cover, photos } = await findArticle()

    await update({
      ...toCoverInput(second, 'Second'),
      photos: [{ fileId: first, alt: 'First' }],
    })

    expect(cover).toMatchObject({ fileId: first, state: 'READY' })
    expect(await findArticle()).toMatchObject({
      cover: photos[0],
      photos: [cover],
    })
  })

  test('shows a guest nothing of a draft with a cover', async () => {
    await update(toCoverInput(await uploadPhoto(app)))

    expect(await sendQuery(app, ARTICLES)).toEqual({
      data: { articles: { items: [], total: 0 } },
    })
    expect(await sendQuery(app, ARTICLE, { slug: 'sizes' })).toMatchObject(
      refusal({ code: 'NOT_FOUND' }),
    )

    await waitForAllJobs(database, JOB)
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

  test('leaves the cover of an edit without it', async () => {
    const fileId = await uploadPhoto(app)

    await update(toCoverInput(fileId))
    await update({ title: 'New' })

    expect(await findCover()).toMatchObject({ fileId })

    await waitForAllJobs(database, JOB)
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

  test('changes nothing when the file of the cover cannot be taken', async () => {
    const taken = await uploadPhoto(app)
    const otherId = await createArticle('care')

    await update(toCoverInput(taken), otherId)

    for (const fileId of [taken, UNKNOWN_ID]) {
      const answer = await update({ title: 'New', ...toCoverInput(fileId) })

      expect(answer).toMatchObject(refusal({ code: 'NOT_FOUND' }))
    }

    expect(await findCover()).toBeNull()
    expect(
      await ask(ADMIN_ARTICLE.replace(PHOTOS, 'title'), { id: articleId }),
    ).toEqual({ data: { adminArticle: { title: 'Title' } } })

    await waitForAllJobs(database, JOB)
  })

  const photo = { fileId: UNKNOWN_ID, alt: 'A shoe' }

  test.each([
    ['no list', null, 'photos'],
    ['one file twice', [photo, photo], 'photos'],
    [
      'too many photos',
      Array.from({ length: ARTICLE_PHOTOS_MAX + 1 }, (_, index) => ({
        ...photo,
        fileId: UNKNOWN_ID.replace(/00$/, String(index).padStart(2, '0')),
      })),
      'photos',
    ],
    ['an empty description', [{ ...photo, alt: ' ' }], 'photos.0.alt'],
  ])('refuses photos of the text with %s', async (_, photos, field) => {
    expect(await update({ photos })).toMatchObject(
      refusal({
        code: 'VALIDATION_FAILED',
        fields: { [field]: expect.any(String) },
      }),
    )
  })

  test.each([
    ['an empty description', { fileId: UNKNOWN_ID, alt: ' ' }, 'cover.alt'],
    [
      'a long description',
      { fileId: UNKNOWN_ID, alt: 'a'.repeat(201) },
      'cover.alt',
    ],
    ['a wrong id', { fileId: 'a-file', alt: 'A shoe' }, 'cover.fileId'],
  ])('refuses a cover with %s', async (_, value, field) => {
    expect(await update({ cover: value })).toMatchObject(
      refusal({
        code: 'VALIDATION_FAILED',
        fields: { [field]: expect.any(String) },
      }),
    )
  })
})
