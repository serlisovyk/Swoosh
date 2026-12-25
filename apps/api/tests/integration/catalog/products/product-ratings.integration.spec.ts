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
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
  setRole,
} from '@tests/support/utils/products.utils'
import { insertReviews } from '@tests/support/utils/ratings.utils'
import {
  DELETE_REVIEW,
  PUBLISH_REVIEW,
  REJECT_REVIEW,
  UPDATE_REVIEW,
} from '@tests/support/utils/reviews.constants'
import {
  createReview,
  insertOrder,
  registerBuyer,
} from '@tests/support/utils/reviews.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const RATING = 'rating { average count breakdown { rating count } }'

const CATALOG = `{ products(input: {}) { items { ${RATING} } } }`

const PRODUCT = `{ product(slug: "air-max") { ${RATING} } }`

const FAVORITES = `{ favorites(input: {}) { items { ${RATING} } } }`

const ADMIN_PRODUCTS = `{ adminProducts(input: {}) { items { ${RATING} } } }`

const ADD_FAVORITE = `mutation ($input: AddFavoritesInput!) {
  addFavorites(input: $input)
}`

function toSlugRatings(list: string): string {
  return `{ ${list}(input: {}) { items { slug rating { average } } } }`
}

function toRating(
  average: number | null,
  ...counts: [number, number, number, number, number]
): object {
  return {
    average,
    count: counts.reduce((total, count) => total + count, 0),
    breakdown: counts.map((count, index) => ({ rating: 5 - index, count })),
  }
}

function inCatalog(rating: object): object {
  return { data: { products: { items: [{ rating }] } } }
}

const NO_RATING = toRating(null, 0, 0, 0, 0, 0)

const FIVE_STARS = toRating(5, 1, 0, 0, 0, 0)

describe('rating of a product', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let productId: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
    acceptCaptcha()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from orders')
    await removeProducts(app)
    await database.db.$client.query(
      "delete from users where email <> 'admin@example.com'",
    )
    await setRole(app, 'ADMIN')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, cookie, categoryId)
  })

  afterAll(async () => {
    await app.close()
  })

  async function writeReview(changes: object = {}) {
    const buyer = await registerBuyer(app, 'jane@example.com')

    await insertOrder(app, 'jane@example.com', productId)

    const id = await createReview(app, buyer, productId, changes)

    return { buyer, id }
  }

  async function moderate(query: string, id: string, version = 1) {
    await askAs(app, cookie, query, { id, input: { version } })
  }

  test('gives no average to a product without a review', async () => {
    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(NO_RATING))
  })

  test('gives a number to a product with a low rating', async () => {
    await insertReviews(app, productId, [1])

    expect(await sendQuery(app, CATALOG)).toEqual(
      inCatalog(toRating(1, 0, 0, 0, 0, 1)),
    )
  })

  test.each(['PENDING', 'REJECTED'])(
    'does not count a %s one',
    async (status) => {
      await insertReviews(app, productId, [5, 4])
      await insertReviews(app, productId, [1], status)

      expect(await sendQuery(app, CATALOG)).toEqual(
        inCatalog(toRating(4.5, 1, 1, 0, 0, 0)),
      )
    },
  )

  test('counts a review from its publication', async () => {
    const { id } = await writeReview({ rating: 4 })

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(NO_RATING))

    await moderate(PUBLISH_REVIEW, id)

    expect(await sendQuery(app, CATALOG)).toEqual(
      inCatalog(toRating(4, 0, 1, 0, 0, 0)),
    )
  })

  test('drops a review that its author changed', async () => {
    const { buyer, id } = await writeReview()

    await moderate(PUBLISH_REVIEW, id)

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(FIVE_STARS))

    await askAs(app, buyer, UPDATE_REVIEW, {
      id,
      input: { rating: 5, text: 'Light and comfortable' },
    })

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(NO_RATING))
  })

  test('drops a published review that is rejected', async () => {
    const { id } = await writeReview()

    await moderate(PUBLISH_REVIEW, id)

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(FIVE_STARS))

    await moderate(REJECT_REVIEW, id)

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(NO_RATING))
  })

  test('drops a deleted review', async () => {
    const { buyer, id } = await writeReview()

    await moderate(PUBLISH_REVIEW, id)

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(FIVE_STARS))

    await askAs(app, buyer, DELETE_REVIEW, { id })

    expect(await sendQuery(app, CATALOG)).toEqual(inCatalog(NO_RATING))
  })

  test('gives the same on the page of the product', async () => {
    await insertReviews(app, productId, [5, 4, 4, 4])

    expect(await sendQuery(app, PRODUCT)).toEqual({
      data: { product: { rating: toRating(4.3, 1, 3, 0, 0, 0) } },
    })
  })

  test('gives the same in the favorites and to the administrator', async () => {
    await insertReviews(app, productId, [3])
    await askAs(app, cookie, ADD_FAVORITE, {
      input: { productIds: [productId] },
    })

    const items = [{ rating: toRating(3, 0, 0, 1, 0, 0) }]

    expect(await askAs(app, cookie, FAVORITES)).toEqual({
      data: { favorites: { items } },
    })
    expect(await askAs(app, cookie, ADMIN_PRODUCTS)).toEqual({
      data: { adminProducts: { items } },
    })
  })

  test('gives each product of a list its own rating', async () => {
    const categoryId = await insertCategory(app, 'Boots', 'boots')

    const otherId = await createProduct(app, cookie, categoryId, {
      slug: 'trail',
    })

    await insertReviews(app, productId, [2])
    await insertReviews(app, otherId, [5])

    const items = [
      { slug: 'trail', rating: { average: 5 } },
      { slug: 'air-max', rating: { average: 2 } },
    ]

    expect(await sendQuery(app, toSlugRatings('products'))).toEqual({
      data: { products: { items } },
    })
    expect(await askAs(app, cookie, toSlugRatings('adminProducts'))).toEqual({
      data: { adminProducts: { items } },
    })
  })
})
