import type { INestApplication } from '@nestjs/common'
import { GraphQLSchemaHost } from '@nestjs/graphql'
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
import { StorageService } from '@/common/storage'
import { REVIEW_STATUS } from '@/modules/catalog/reviews'
import { USER_ROLE } from '@/modules/identity/users'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  createProduct,
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import {
  AUTHORS,
  GUEST_REVIEW_LIST,
  PAGE,
  PENDING_REVIEW,
  PUBLISHED_REVIEW,
  REJECTED_REVIEW,
} from '@tests/support/utils/review-guest.constants'
import { findOpenReviews } from '@tests/support/utils/review-guest.utils'
import { REVIEW_PHOTOS_JOB } from '@tests/support/utils/review-photos.constants'
import {
  ADMIN_REVIEWS,
  UPDATE_REVIEW,
} from '@tests/support/utils/reviews.constants'
import {
  createReview,
  insertOrder,
  registerBuyer,
  sendReviewPhoto,
} from '@tests/support/utils/reviews.utils'
import { toSelection } from '@tests/support/utils/schema.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function listed(...ids: string[]): object {
  return {
    data: {
      guestReviews: { total: ids.length, items: ids.map((id) => ({ id })) },
    },
  }
}

function withoutSignatures(answer: unknown): unknown {
  const text = JSON.stringify(answer).replace(/\?[^"]*/g, '')

  return JSON.parse(text)
}

describe('the reviews that a guest of the admin panel sees', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let cookies: string[]
  let productId: string
  let published: string
  let pending: string
  let rejected: string
  let publishedFile: string
  let hiddenFiles: string[]

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    cookies = []

    for (const { email, name } of AUTHORS) {
      cookies.push(await registerBuyer(app, email, name))
    }

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await removeProducts(app)
    await query('delete from files')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)

    const files = []
    const reviewIds = []

    for (const [index, { email, rating, text }] of AUTHORS.entries()) {
      const cookie = cookies[index] ?? ''

      await insertOrder(app, email, productId)

      const fileId = await sendReviewPhoto(app, cookie, productId)
      const changes = { rating, text, photoIds: [fileId] }

      files.push(fileId)
      reviewIds.push(await createReview(app, cookie, productId, changes))
    }

    await waitForAllJobs(database, REVIEW_PHOTOS_JOB)

    const [publishedId = '', pendingId = '', rejectedId = ''] = reviewIds
    const [shownFile = '', ...otherFiles] = files

    published = publishedId
    pending = pendingId
    rejected = rejectedId
    publishedFile = shownFile
    hiddenFiles = otherFiles

    await setStatus(published, REVIEW_STATUS.PUBLISHED)
    await setStatus(rejected, REVIEW_STATUS.REJECTED)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function setStatus(id: string, status: string): Promise<void> {
    return query('update reviews set status = $1 where id = $2', [status, id])
  }

  function findPhotoId(fileId: string): Promise<string> {
    return findId(
      app,
      'select id from review_photos where file_id = $1',
      fileId,
    )
  }

  function ask(input: object = {}, cookie = ''): Promise<unknown> {
    const variables = { input: { ...PAGE, ...input } }

    return askAs(app, cookie, GUEST_REVIEW_LIST, variables)
  }

  function askForEveryField(input: object = {}): Promise<unknown> {
    const { schema } = app.get(GraphQLSchemaHost)
    const page = schema.getType('GuestReviewsPage')

    const everyField = `query ($input: GuestReviewsInput!) {
      guestReviews(input: $input)${toSelection(page)}
    }`

    return askAs(app, '', everyField, { input: { ...PAGE, ...input } })
  }

  function spyOnSigning() {
    return jest.spyOn(app.get(StorageService), 'createDownloadUrl')
  }

  test('tells of a review that is not published only the open facts', async () => {
    const hidden = {
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
      product: { id: productId, name: 'Air Max', slug: 'air-max' },
      published: null,
    }

    const body = await askForEveryField()

    expect(body).toEqual({
      data: {
        guestReviews: {
          total: 3,
          items: [
            { id: rejected, rating: 1, status: 'REJECTED', ...hidden },
            { id: pending, rating: 3, status: 'PENDING', ...hidden },
            {
              ...hidden,
              id: published,
              rating: 5,
              status: 'PUBLISHED',
              published: {
                text: PUBLISHED_REVIEW.text,
                authorName: 'Jane D.',
                photos: [{ sizes: expect.any(Array) }],
              },
            },
          ],
        },
      },
    })
  })

  test('holds no email, full name, hidden text or hidden photo in any field', async () => {
    const accountIds = await Promise.all(
      AUTHORS.map(({ email }) =>
        findId(app, 'select id from users where email = $1', email),
      ),
    )
    const hiddenPhotoIds = await Promise.all(hiddenFiles.map(findPhotoId))
    const secrets = [
      ...AUTHORS.flatMap(({ email, name }) => [email, name]),
      PENDING_REVIEW.text,
      REJECTED_REVIEW.text,
      ...accountIds,
      ...hiddenFiles,
      ...hiddenPhotoIds,
      publishedFile,
    ]

    const answer = JSON.stringify(await askForEveryField())

    const found = secrets.filter((value) =>
      answer.toLowerCase().includes(value.toLowerCase()),
    )

    expect(found).toEqual([])
    expect(answer).toContain(await findPhotoId(publishedFile))
  })

  test('reads and signs the photos of the published review only', async () => {
    const photoId = await findPhotoId(publishedFile)
    const signing = spyOnSigning()
    const reading = jest.spyOn(database.db.$client, 'query')

    await askForEveryField()

    const keys = signing.mock.calls.map(([key]) => key)
    const photoQueries = JSON.stringify(
      reading.mock.calls.filter((call) =>
        JSON.stringify(call).includes('from \\"review_photos\\"'),
      ),
    )

    expect(keys).toHaveLength(3)
    expect(keys.filter((key) => !key.includes(photoId))).toEqual([])
    expect(photoQueries).toContain(published)
    expect(photoQueries).not.toContain(pending)
    expect(photoQueries).not.toContain(rejected)
  })

  test.each([REVIEW_STATUS.PENDING, REVIEW_STATUS.REJECTED])(
    'signs nothing for a %s review',
    async (status) => {
      const signing = spyOnSigning()

      const body = await askForEveryField({ status })

      expect(body).toHaveProperty('data.guestReviews.total', 1)
      expect(signing).not.toHaveBeenCalled()
    },
  )

  test('shows a published review as the open list does', async () => {
    const [review = {}] = await findOpenReviews(app, productId)

    const body = await askForEveryField({ status: REVIEW_STATUS.PUBLISHED })

    expect(withoutSignatures(body)).toMatchObject({
      data: {
        guestReviews: { items: [{ published: withoutSignatures(review) }] },
      },
    })
  })

  test('loses the text of a published review that was edited', async () => {
    const changes = { rating: 2, text: 'The sole came off' }

    await askAs(app, cookies[0] ?? '', UPDATE_REVIEW, {
      id: published,
      input: changes,
    })

    const signing = spyOnSigning()

    const body = await askForEveryField()

    const answer = JSON.stringify(body)

    expect(answer).not.toContain(PUBLISHED_REVIEW.text)
    expect(answer).not.toContain(changes.text)
    expect(body).toMatchObject({
      data: {
        guestReviews: {
          items: [
            { id: published, rating: 2, status: 'PENDING', published: null },
            { id: rejected },
            { id: pending },
          ],
        },
      },
    })
    expect(signing).not.toHaveBeenCalled()
  })

  test('shows a published review of a withdrawn product', async () => {
    await query('update products set is_withdrawn = true')

    const body = await askForEveryField({ status: REVIEW_STATUS.PUBLISHED })

    expect(body).toMatchObject({
      data: {
        guestReviews: {
          items: [{ published: { text: PUBLISHED_REVIEW.text } }],
        },
      },
    })
  })

  test('keeps the reviews of the status', async () => {
    expect(await ask({ status: REVIEW_STATUS.PENDING })).toMatchObject(
      listed(pending),
    )
    expect(await ask({ status: null })).toMatchObject(
      listed(rejected, pending, published),
    )
  })

  test('gives one page', async () => {
    const body = await ask({ page: 2, pageSize: 1 })

    expect(body).toMatchObject({
      data: { guestReviews: { total: 3, items: [{ id: pending }] } },
    })
  })

  test.each([USER_ROLE.USER, USER_ROLE.MANAGER])(
    'answers a signed-in %s as anyone',
    async (role) => {
      const email = `${role.toLowerCase()}@example.com`
      const cookie = await registerCustomer(app, email, 'secret123')
      await query('update users set role = $1 where email = $2', [role, email])

      expect(await ask({}, cookie)).toMatchObject(
        listed(rejected, pending, published),
      )
    },
  )

  test('leaves the list of the staff closed', async () => {
    const body = await askAs(app, '', ADMIN_REVIEWS, { input: PAGE })

    expect(body).toMatchObject(refusal('UNAUTHORIZED'))
  })

  test.each([{ page: 0 }, { pageSize: 101 }])(
    'refuses the page %o',
    async (input) => {
      const [field = ''] = Object.keys(input)

      expect(await ask(input)).toMatchObject(
        refusal('VALIDATION_FAILED', { [field]: expect.any(String) }),
      )
    },
  )

  test('allows 30 calls a minute', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 30; call += 1) {
      expect(await ask({ pageSize: 1 })).toHaveProperty('data.guestReviews')
    }

    expect(await ask()).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
