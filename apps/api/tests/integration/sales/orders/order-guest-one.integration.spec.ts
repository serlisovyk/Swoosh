import { randomUUID } from 'node:crypto'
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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  PERSONAL_ORDER,
  PERSONAL_PROMO_CODE,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { toSelection } from '@tests/support/utils/schema.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const GUEST_ORDER = `query ($id: ID!) {
  guestOrder(id: $id) { id }
}`

function given(id: string): object {
  return { data: { guestOrder: { id } } }
}

describe('one order that a guest of the admin panel sees', () => {
  let app: INestApplication
  let database: DatabaseService
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    size = await findSizeId(app, 'White', 42.5)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await query('update product_sizes set stock = 50')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function order(changes: object = {}): Promise<string> {
    const input = {
      ...PICKUP_ORDER,
      expectedTotal: REDUCED_PRICE,
      ...changes,
    }

    return placeOrder(app, size, input)
  }

  function ask(id: string, cookie = ''): Promise<unknown> {
    return askAs(app, cookie, GUEST_ORDER, { id })
  }

  test('tells nothing about the buyer in any field', async () => {
    const id = await order({ ...PERSONAL_ORDER, expectedTotal: 10_000 })
    await query(
      'update orders set promo_code = $1, promo_discount = 500 where id = $2',
      [PERSONAL_PROMO_CODE, id],
    )
    const { address, firstName, lastName, email, phone, comment } =
      PERSONAL_ORDER
    const personal = [
      firstName,
      lastName,
      email,
      phone,
      comment,
      ...Object.values(address),
      PERSONAL_PROMO_CODE,
      await findToken(app, id),
    ]
    const { schema } = app.get(GraphQLSchemaHost)
    const everyField = `query ($id: ID!) {
      guestOrder(id: $id)${toSelection(schema.getType('GuestOrder'))}
    }`

    const body = await askAs(app, '', everyField, { id })

    const answer = JSON.stringify(body).toLowerCase()
    const found = personal.filter((value) =>
      answer.includes(value.toLowerCase()),
    )

    expect(found).toEqual([])
    expect(body).toMatchObject({
      data: {
        guestOrder: {
          id,
          promoDiscount: 500,
          items: [{ name: 'Air Max', productSlug: 'air-max' }],
        },
      },
    })
  })

  test.each(['USER', 'MANAGER'])(
    'answers a signed-in %s as anyone',
    async (role) => {
      const id = await order()
      const cookie = await registerCustomer(app, 'a@example.com', 'secret123')
      await query(`update users set role = $1 where email = 'a@example.com'`, [
        role,
      ])

      expect(await ask(id, cookie)).toMatchObject(given(id))
    },
  )

  test('refuses an order that does not exist', async () => {
    expect(await ask(randomUUID())).toMatchObject(refusal('NOT_FOUND'))
  })

  test('refuses an id that is no UUID', async () => {
    expect(await ask('10001')).toMatchObject(refusal('BAD_REQUEST'))
  })

  test('allows 30 calls a minute', async () => {
    const id = await order()
    jest.restoreAllMocks()

    for (let call = 0; call < 30; call += 1) {
      expect(await ask(id)).toMatchObject(given(id))
    }

    expect(await ask(id)).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
