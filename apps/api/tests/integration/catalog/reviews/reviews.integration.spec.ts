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
import { REVIEW_TEXT_MAX_LENGTH } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { confirmEmail } from '@tests/support/utils/orders.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import {
  createProduct,
  insertCategory,
  registerAdmin,
  removeProducts,
} from '@tests/support/utils/products.utils'
import {
  CREATE_REVIEW,
  DELETE_REVIEW,
  MY_REVIEW,
  REVIEW,
  UPDATE_REVIEW,
} from '@tests/support/utils/reviews.constants'
import {
  createReview,
  insertOrder,
  registerBuyer,
} from '@tests/support/utils/reviews.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const BUYER = 'buyer@example.com'

const OTHER = 'other@example.com'

function mine(canReview: boolean, review: object | null = null): object {
  return { data: { myReview: { canReview, review } } }
}

describe('reviews of a buyer', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let other: string
  let categoryId: string
  let productId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    buyer = await registerBuyer(app, BUYER, 'Jane Doe')
    other = await registerBuyer(app, OTHER)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from orders')
    await database.db.$client.query(
      'update users set email_confirmed_at = null',
    )
    await removeProducts(app)

    categoryId = await insertCategory(app, 'Sneakers', 'sneakers')

    productId = await createProduct(app, admin, categoryId)
  })

  afterAll(() => app.close())

  function write(changes: object = {}, cookie = buyer): Promise<unknown> {
    const input = { ...REVIEW, productId, ...changes }

    return askAs(app, cookie, CREATE_REVIEW, { input })
  }

  function change(
    id: string,
    input: object = REVIEW,
    cookie = buyer,
  ): Promise<unknown> {
    return askAs(app, cookie, UPDATE_REVIEW, { id, input })
  }

  function remove(id: string, cookie = buyer): Promise<unknown> {
    return askAs(app, cookie, DELETE_REVIEW, { id })
  }

  function ask(id = productId, cookie = buyer): Promise<unknown> {
    return askAs(app, cookie, MY_REVIEW, { productId: id })
  }

  function receive(email = BUYER): Promise<void> {
    return insertOrder(app, email, productId)
  }

  async function writeReceived(): Promise<string> {
    await receive()

    return createReview(app, buyer, productId)
  }

  async function withdraw(): Promise<void> {
    await database.db.$client.query('update products set is_withdrawn = true')
  }

  async function storedReviews(): Promise<unknown[]> {
    const { rows } = await database.db.$client.query<object>(
      'select rating, status, version, author_name from reviews',
    )

    return rows
  }

  test.each([
    [CREATE_REVIEW, { input: { ...REVIEW, productId: UNKNOWN_ID } }],
    [UPDATE_REVIEW, { id: UNKNOWN_ID, input: REVIEW }],
    [DELETE_REVIEW, { id: UNKNOWN_ID }],
    [MY_REVIEW, { productId: UNKNOWN_ID }],
  ])('refuses a guest: %s', async (query, variables) => {
    expect(await sendQuery(app, query, variables)).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
  })

  test('refuses a product id that is not a UUID', async () => {
    expect(await ask('sneakers')).toMatchObject(refusal('BAD_REQUEST'))
  })

  test('lets the one who received the product write', async () => {
    await receive()

    expect(await ask()).toEqual(mine(true))
  })

  test.each(['PROCESSING', 'CANCELLED'])(
    'takes no review for an order in the status %s',
    async (status) => {
      await insertOrder(app, BUYER, productId, status)

      expect(await ask()).toEqual(mine(false))
      expect(await write()).toMatchObject(refusal('FORBIDDEN'))
    },
  )

  test('takes no review for the order of another user', async () => {
    await receive(OTHER)

    expect(await ask()).toEqual(mine(false))
    expect(await write()).toMatchObject(refusal('FORBIDDEN'))
  })

  test('keeps the right and the review to their own product', async () => {
    const otherProductId = await createProduct(app, admin, categoryId, {
      name: 'Forum',
      slug: 'forum',
    })

    await receive()

    expect(await ask(otherProductId)).toEqual(mine(false))
    expect(await write({ productId: otherProductId })).toMatchObject(
      refusal('FORBIDDEN'),
    )

    await createReview(app, buyer, productId)

    expect(await ask(otherProductId)).toEqual(mine(false))
  })

  async function receiveAsGuest(): Promise<void> {
    await receive()

    await database.db.$client.query('update orders set user_id = null')
  }

  test('lets the guest with a confirmed email write', async () => {
    await receiveAsGuest()
    await confirmEmail(app, BUYER)

    expect(await ask()).toEqual(mine(true))
    expect(await write()).toMatchObject({
      data: { createReview: { status: 'PENDING' } },
    })
  })

  test('takes no review for a guest order of an unconfirmed email', async () => {
    await receiveAsGuest()

    expect(await ask()).toEqual(mine(false))
    expect(await write()).toMatchObject(refusal('FORBIDDEN'))
  })

  test('takes no review for an order of another account with the email', async () => {
    await receive(OTHER)
    await database.db.$client.query('update orders set email = $1', [BUYER])
    await confirmEmail(app, BUYER)

    expect(await ask()).toEqual(mine(false))
    expect(await write()).toMatchObject(refusal('FORBIDDEN'))
  })

  test('takes a review and shows it to the author as pending', async () => {
    await receive()

    expect(await write({ text: '  Light\nand soft  ' })).toMatchObject({
      data: {
        createReview: {
          rating: 5,
          text: 'Light\nand soft',
          status: 'PENDING',
        },
      },
    })
    expect(await ask()).toEqual(
      mine(false, { rating: 5, text: 'Light\nand soft', status: 'PENDING' }),
    )
    expect(await storedReviews()).toEqual([
      {
        rating: 5,
        status: 'PENDING',
        version: 1,
        author_name: 'Jane Doe',
      },
    ])
  })

  test('does not show a review to another user', async () => {
    await writeReceived()

    expect(await ask(productId, other)).toEqual(mine(false))
  })

  test.each([
    ['rating', 0],
    ['rating', 6],
    ['text', '   '],
    ['text', 'a'.repeat(REVIEW_TEXT_MAX_LENGTH + 1)],
  ])('refuses a wrong %s: %s', async (field, value) => {
    await receive()

    expect(await write({ [field]: value })).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { [field]: expect.any(String) },
          },
        },
      ],
    })
    expect(await storedReviews()).toEqual([])
  })

  test('takes a text of the largest length', async () => {
    await receive()

    const text = 'a'.repeat(REVIEW_TEXT_MAX_LENGTH)

    expect(await write({ text })).toMatchObject({
      data: { createReview: { text } },
    })
  })

  test('takes no review of an unknown product', async () => {
    expect(await write({ productId: UNKNOWN_ID })).toMatchObject(
      refusal('NOT_FOUND'),
    )
    expect(await ask(UNKNOWN_ID)).toEqual(mine(false))
  })

  test('takes no review of a withdrawn product', async () => {
    await receive()
    await withdraw()

    expect(await ask()).toEqual(mine(false))
    expect(await write()).toMatchObject(refusal('NOT_FOUND'))
  })

  test('takes one review of a product from one account', async () => {
    await writeReceived()

    expect(await write()).toMatchObject(
      refusal('VALIDATION_FAILED', { productId: 'TAKEN' }),
    )
  })

  test('takes one of two reviews sent at the same moment', async () => {
    await receive()

    const results = await startWhileLocked(
      database,
      'lock table reviews in share mode',
      () => write(),
      () => write(),
    )

    const answers = results.map((result) =>
      result.status === 'fulfilled' ? JSON.stringify(result.value) : '',
    )

    expect(answers.filter((answer) => answer.includes('TAKEN'))).toHaveLength(1)
    expect(await storedReviews()).toHaveLength(1)
  })

  test('makes an edited review pending again, with the name of today', async () => {
    const id = await writeReceived()

    await database.db.$client.query("update reviews set status = 'PUBLISHED'")
    await database.db.$client.query(
      "update users set name = 'Jane Smith' where email = $1",
      [BUYER],
    )

    expect(await change(id, { rating: 5, text: 'Still soft' })).toMatchObject({
      data: { updateReview: { id, text: 'Still soft', status: 'PENDING' } },
    })
    expect(await ask()).toEqual(
      mine(false, { rating: 5, text: 'Still soft', status: 'PENDING' }),
    )
    expect(await storedReviews()).toEqual([
      {
        rating: 5,
        status: 'PENDING',
        version: 2,
        author_name: 'Jane Smith',
      },
    ])

    await database.db.$client.query(
      "update users set name = 'Jane Doe' where email = $1",
      [BUYER],
    )
  })

  test('changes and removes only the own review', async () => {
    const id = await writeReceived()

    expect(await change(id, REVIEW, other)).toMatchObject(refusal('NOT_FOUND'))
    expect(await remove(id, other)).toMatchObject(refusal('NOT_FOUND'))
    expect(await change(UNKNOWN_ID)).toMatchObject(refusal('NOT_FOUND'))
    expect(await storedReviews()).toHaveLength(1)
  })

  test('removes a review, after which a new one may be written', async () => {
    const id = await writeReceived()

    expect(await remove(id)).toEqual({ data: { deleteReview: true } })
    expect(await ask()).toEqual(mine(true))
    expect(await remove(id)).toMatchObject(refusal('NOT_FOUND'))
  })

  test('leaves the review of a withdrawn product to its author', async () => {
    const id = await writeReceived()

    await withdraw()

    expect(await ask()).toEqual(mine(false, { ...REVIEW, status: 'PENDING' }))
    expect(await change(id, { rating: 2, text: 'Worn out' })).toMatchObject({
      data: { updateReview: { rating: 2 } },
    })
    expect(await remove(id)).toEqual({ data: { deleteReview: true } })
  })
})
