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
import {
  ARTICLE_PHOTOS_JOB,
  UPDATE_ARTICLE_PHOTOS,
} from '@tests/support/utils/article-photos.constants'
import type { ArticleWithPhotos } from '@tests/support/utils/article-photos.types'
import {
  createPlainArticle,
  findArticlePhotos,
  toCoverInput,
} from '@tests/support/utils/article-photos.utils'
import { DELETE_ARTICLE } from '@tests/support/utils/articles.constants'
import { waitForLockWaits } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import type { DescribedPhotoAnswer } from '@tests/support/utils/photo-answers.types'
import { findFileStates } from '@tests/support/utils/photo-answers.utils'
import {
  countSizeObjects,
  uploadPhoto,
} from '@tests/support/utils/photos.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'

describe('removal of photos of articles', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let articleId: string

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

    articleId = await createPlainArticle(app, cookie, 'sizes')
  })

  afterAll(async () => {
    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function ask(query: string, variables?: object): Promise<unknown> {
    return askAs(app, cookie, query, variables)
  }

  function update(input: object, id = articleId): Promise<unknown> {
    return ask(UPDATE_ARTICLE_PHOTOS, { id, input })
  }

  function findArticle(id = articleId): Promise<ArticleWithPhotos> {
    return findArticlePhotos(app, cookie, id)
  }

  async function findCover(
    id = articleId,
  ): Promise<DescribedPhotoAnswer | null> {
    const { cover } = await findArticle(id)

    return cover
  }

  async function findPhotos(): Promise<DescribedPhotoAnswer[]> {
    const { photos } = await findArticle()

    return photos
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
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    const [removed, kept] = await findPhotos()
    const cover = await findCover()

    await update({ photos: [{ fileId: stays, alt: 'Moved' }] })
    await update({ title: 'New' })
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    expect(await findPhotos()).toEqual([{ ...kept, alt: 'Moved' }])
    expect(await findCover()).toEqual(cover)
    expect(await findFileStates(app)).toEqual({
      [stays]: 'USED',
      [leaves]: 'READY',
      [main]: 'USED',
    })

    const response = await fetch(removed?.sizes[0]?.url ?? '')

    expect(response.ok).toBe(false)

    await update({ photos: [] })
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    expect(await findPhotos()).toEqual([])
    expect(await findCover()).toEqual(cover)
  })

  test('replaces and removes the cover with its sizes and file', async () => {
    const old = await uploadPhoto(app)
    const next = await uploadPhoto(app)

    await update(toCoverInput(old))
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    const [oldPhotoId = ''] = await findPhotoIds()

    await update(toCoverInput(next))
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    expect(await countSizeObjects(app, oldPhotoId)).toBe(0)
    expect(await findCover()).toMatchObject({ fileId: next })
    expect(await findFileStates(app)).toEqual({
      [old]: 'READY',
      [next]: 'USED',
    })

    await update({ cover: null })
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    expect(await findCover()).toBeNull()
    expect(await findFileStates(app)).toEqual({
      [old]: 'READY',
      [next]: 'READY',
    })
  })

  test('leaves no file of a deleted article and keeps those of others', async () => {
    const own = await uploadPhoto(app)
    const other = await uploadPhoto(app)
    const otherId = await createPlainArticle(app, cookie, 'care')

    const inText = await uploadPhoto(app)

    await update({
      ...toCoverInput(own),
      photos: [{ fileId: inText, alt: 'In the text' }],
    })
    await update(toCoverInput(other), otherId)
    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    const ownPhotoIds = await findPhotoIds()
    const [otherPhotoId = ''] = await findPhotoIds(otherId)

    expect(await ask(DELETE_ARTICLE, { id: articleId })).toEqual({
      data: { deleteArticle: true },
    })

    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)

    expect(ownPhotoIds).toHaveLength(2)

    for (const photoId of ownPhotoIds) {
      expect(await countSizeObjects(app, photoId)).toBe(0)
    }

    expect(await countSizeObjects(app, otherPhotoId)).toBe(3)
    expect(await findCover(otherId)).toMatchObject({ state: 'READY' })
    expect(await findFileStates(app)).toEqual({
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

    const removal = ask(DELETE_ARTICLE, { id: articleId })

    await waitForLockWaits(database.db, 2)
    await holder.query('commit')

    holder.release()

    expect(await edit).toHaveProperty('data.updateArticle.id', articleId)
    expect(await removal).toEqual({ data: { deleteArticle: true } })
    expect(await findFileStates(app)).toEqual({ [fileId]: 'READY' })

    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)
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

    await waitForAllJobs(database, ARTICLE_PHOTOS_JOB)
  })
})
