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
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  createProduct,
  insertCategory,
  registerAdmin,
} from '@tests/support/utils/products.utils'
import {
  CREATE_REVIEW,
  REVIEW,
  UPDATE_REVIEW,
} from '@tests/support/utils/reviews.constants'
import {
  createReview,
  insertOrder,
  registerBuyer,
} from '@tests/support/utils/reviews.utils'
import {
  failAfterMessage,
  readQueuedMessages,
} from '@tests/support/utils/telegram.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const BUYER = 'buyer@example.com'

function message(rating: number): string {
  return `⭐ Review waiting for approval\nProduct: Air Max\nRating: ${rating} of 5`
}

describe('the message about a review', () => {
  let app: INestApplication
  let database: DatabaseService
  let buyer: string
  let productId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    const admin = await registerAdmin(app)

    buyer = await registerBuyer(app, BUYER, 'Jane Doe')

    const categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)

    await insertOrder(app, BUYER, productId)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await query('delete from reviews')
    await query('delete from pgboss.job')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  async function findRatings(): Promise<unknown[]> {
    const { rows } = await database.db.$client.query<object>(
      'select rating from reviews',
    )

    return rows
  }

  function write(): Promise<unknown> {
    const input = { ...REVIEW, productId }

    return askAs(app, buyer, CREATE_REVIEW, { input })
  }

  function change(id: string): Promise<unknown> {
    const input = { ...REVIEW, rating: 2 }

    return askAs(app, buyer, UPDATE_REVIEW, { id, input })
  }

  test('has the product and the rating', async () => {
    await write()

    expect(await readQueuedMessages(app)).toEqual([message(5)])
  })

  test('comes again for a changed review', async () => {
    const id = await createReview(app, buyer, productId)

    await change(id)

    expect(await readQueuedMessages(app)).toEqual([message(5), message(2)])
  })

  test('is not left by a new review that is not saved', async () => {
    failAfterMessage(app)

    expect(await write()).toMatchObject(refusal('INTERNAL'))

    expect(await findRatings()).toEqual([])
    expect(await readQueuedMessages(app)).toEqual([])
  })

  test('is not left by a change that is not saved', async () => {
    const id = await createReview(app, buyer, productId)
    await query('delete from pgboss.job')
    failAfterMessage(app)

    expect(await change(id)).toMatchObject(refusal('INTERNAL'))

    expect(await findRatings()).toEqual([{ rating: 5 }])
    expect(await readQueuedMessages(app)).toEqual([])
  })
})
