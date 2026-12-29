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
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { CATALOG_SLUGS } from '@tests/support/utils/catalog.constants'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADD_FAVORITES,
  FAVORITE_IDS,
} from '@tests/support/utils/favorites.constants'
import { MY_ORDER, PICKUP_ORDER } from '@tests/support/utils/orders.constants'
import { removeSalesData, sendOrder } from '@tests/support/utils/orders.utils'
import {
  AIR_MAX,
  CREATE_PRODUCT,
  PRODUCT,
  UPDATE_PRODUCT,
} from '@tests/support/utils/products.constants'
import {
  findId,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import {
  CREATE_REVIEW,
  CREATE_REVIEW_UPLOAD,
  MY_REVIEW,
  REVIEW,
} from '@tests/support/utils/reviews.constants'
import { insertOrder, registerBuyer } from '@tests/support/utils/reviews.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const BY_IDS = `query ($input: ProductsByIdsInput!) {
  productsByIds(input: $input) { total }
}`

const FILTERS = `{ productFilters { categories { slug } sizes colors } }`

const EMAIL = 'buyer@example.com'

function foundInCatalog(total: number): object {
  return { data: { products: { total } } }
}

describe('a draft for buyers', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let categoryId: string
  let id: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await removeProducts(app)

    buyer = await registerBuyer(app, EMAIL)
    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    const input = { ...AIR_MAX, categoryId }

    await askAs(app, admin, CREATE_PRODUCT, { input })

    id = await findId(
      app,
      'select id from products where slug = $1',
      AIR_MAX.slug,
    )

    await database.db.$client.query('update product_sizes set stock = 5')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function publish(): Promise<unknown> {
    const input = { isWithdrawn: false }

    return askAs(app, admin, UPDATE_PRODUCT, { id, input })
  }

  function listCatalog(input: object): Promise<unknown> {
    return sendQuery(app, CATALOG_SLUGS, { input })
  }

  async function addFavorite(): Promise<unknown> {
    await askAs(app, buyer, ADD_FAVORITES, { input: { productIds: [id] } })

    return askAs(app, buyer, FAVORITE_IDS)
  }

  async function addPair(): Promise<unknown> {
    const sizeId = await findSizeId(app, 'White', 42.5)

    const { body } = await addToCart(app, sizeId, 1, buyer)

    return body
  }

  async function askReviewRight(): Promise<unknown> {
    await insertOrder(app, EMAIL, id)

    return askAs(app, buyer, MY_REVIEW, { productId: id })
  }

  async function review(): Promise<unknown> {
    await insertOrder(app, EMAIL, id)

    const input = { ...REVIEW, productId: id }

    return askAs(app, buyer, CREATE_REVIEW, { input })
  }

  async function uploadReviewPhoto(): Promise<unknown> {
    await insertOrder(app, EMAIL, id)

    const input = { productId: id, contentType: 'image/png', size: 100 }

    return askAs(app, buyer, CREATE_REVIEW_UPLOAD, { input })
  }

  async function readOrderHistory(): Promise<unknown> {
    await insertOrder(app, EMAIL, id)

    const orderId = await findId(
      app,
      'select order_id as id from order_items where product_id = $1',
      id,
    )

    return askAs(app, buyer, MY_ORDER, { id: orderId })
  }

  test.each([
    [
      'the catalog and the sitemap',
      () => listCatalog({}),
      foundInCatalog(0),
      foundInCatalog(1),
    ],
    [
      'the search',
      () => listCatalog({ search: 'Air Max' }),
      foundInCatalog(0),
      foundInCatalog(1),
    ],
    [
      'the similar products of its category',
      () => listCatalog({ categoryIds: [categoryId] }),
      foundInCatalog(0),
      foundInCatalog(1),
    ],
    [
      'the values of the filters',
      () => sendQuery(app, FILTERS),
      { data: { productFilters: { categories: [], sizes: [], colors: [] } } },
      {
        data: {
          productFilters: {
            categories: [{ slug: 'sneakers' }],
            sizes: [42, 42.5, 43],
            colors: ['Black', 'White'],
          },
        },
      },
    ],
    [
      'the products by ids',
      () => sendQuery(app, BY_IDS, { input: { productIds: [id] } }),
      { data: { productsByIds: { total: 0 } } },
      { data: { productsByIds: { total: 1 } } },
    ],
    [
      'its page',
      () => sendQuery(app, PRODUCT, { slug: AIR_MAX.slug }),
      refusal('NOT_FOUND'),
      { data: { product: { slug: AIR_MAX.slug } } },
    ],
    [
      'the favorites',
      addFavorite,
      { data: { favoriteProductIds: [] } },
      { data: { favoriteProductIds: [expect.any(String)] } },
    ],
    [
      'the cart',
      addPair,
      refusal('NOT_FOUND'),
      { data: { addToCart: { items: [{ state: 'AVAILABLE' }] } } },
    ],
    [
      'the right to a review',
      askReviewRight,
      { data: { myReview: { canReview: false } } },
      { data: { myReview: { canReview: true } } },
    ],
    [
      'the reviews',
      review,
      refusal('NOT_FOUND'),
      { data: { createReview: { status: 'PENDING' } } },
    ],
    [
      'the photos of a review',
      uploadReviewPhoto,
      refusal('NOT_FOUND'),
      { data: { createReviewUpload: { id: expect.any(String) } } },
    ],
    [
      'the addresses in the history of orders',
      readOrderHistory,
      { data: { myOrder: { items: [{ productSlug: null }] } } },
      { data: { myOrder: { items: [{ productSlug: AIR_MAX.slug }] } } },
    ],
  ])(
    'keeps a draft out of %s until publication',
    async (_, ask, hidden, shown) => {
      expect(await ask()).toMatchObject(hidden)

      await publish()

      expect(await ask()).toMatchObject(shown)
    },
  )

  test('refuses an order of a pair of a draft', async () => {
    await publish()

    await addPair()

    await database.db.$client.query(
      'update products set is_withdrawn = true, published_at = null',
    )

    const { body } = await sendOrder(
      app,
      { ...PICKUP_ORDER, expectedTotal: AIR_MAX.price },
      buyer,
    )

    expect(body).toMatchObject(
      refusal('VALIDATION_FAILED', { cart: 'UNAVAILABLE' }),
    )
  })
})
