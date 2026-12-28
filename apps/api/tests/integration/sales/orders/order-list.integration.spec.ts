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
import { ProductPhotosRepository } from '@/modules/catalog/products/photos'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDER_LIST,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PAGE = { page: 1, pageSize: 20 }

function listed(...ids: string[]): object {
  return {
    data: {
      adminOrders: { total: ids.length, items: ids.map((id) => ({ id })) },
    },
  }
}

function counted(
  processing: number,
  sent: number,
  completed: number,
  cancelled: number,
): object {
  return {
    data: {
      adminOrders: {
        statusCounts: [
          { status: 'PROCESSING', count: processing },
          { status: 'SENT', count: sent },
          { status: 'COMPLETED', count: completed },
          { status: 'CANCELLED', count: cancelled },
        ],
      },
    },
  }
}

describe('the list of orders of the admin panel', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'White', 42.5)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await query('delete from product_photos')
    await query('delete from files')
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

  async function change(id: string, assignments: string): Promise<void> {
    await query(`update orders set ${assignments} where id = $1`, [id])
  }

  async function addPhotos(): Promise<void> {
    const sizes = [{ targetWidth: 360, width: 360, height: 240 }]

    await query(
      `with file as (
         insert into files (key, content_type, size, state)
         select key, 'image/png', 1, 'USED'
         from unnest(array['a', 'b', 'c']) key
         returning id, key
       )
       insert into product_photos (product_id, file_id, alt, position, state,
         sizes)
       select products.id, file.id, file.key,
         array_position(array['a', 'b', 'c'], file.key),
         case file.key when 'a' then 'PENDING' else 'READY' end::photo_state,
         $1::jsonb
       from products, file where products.name = 'Air Max'`,
      [JSON.stringify(sizes)],
    )
  }

  async function addLine(
    orderId: string,
    productName: string,
    price: number,
  ): Promise<void> {
    await query(
      `insert into order_items (order_id, position, product_id, name, slug,
         color, size, price, quantity)
       select $1, 1, id, name, slug, 'White', 42, $3, 1
       from products where name = $2`,
      [orderId, productName, price],
    )
  }

  async function placeThree(): Promise<[string, string, string]> {
    const first = await order()
    const second = await order()
    const third = await order()

    await change(first, `created_at = now() + interval '2 hours'`)
    await change(second, `created_at = now() + interval '1 hour'`)

    return [first, second, third]
  }

  function ask(input: object = {}, cookie = admin): Promise<unknown> {
    const variables = { input: { ...PAGE, ...input } }

    return askAs(app, cookie, ADMIN_ORDER_LIST, variables)
  }

  describe('filters', () => {
    let cash: string
    let card: string
    let paid: string
    let unpaid: string

    beforeEach(async () => {
      cash = await order()
      card = await order()
      paid = await order()
      unpaid = await order()

      await change(card, `payment_method = 'CARD_ON_RECEIPT'`)
      await change(
        paid,
        `payment_method = 'ONLINE', payment_status = 'PAID',
         delivery_method = 'COURIER'`,
      )
      await change(
        unpaid,
        `payment_method = 'ONLINE', payment_status = 'UNPAID'`,
      )
    })

    test('keeps the orders of a payment status', async () => {
      expect(await ask({ paymentStatus: 'PAID' })).toMatchObject(listed(paid))
      expect(await ask({ paymentStatus: 'UNPAID' })).toMatchObject(
        listed(unpaid),
      )
      expect(await ask({ paymentStatus: 'REFUNDED' })).toMatchObject(listed())
    })

    test('keeps the orders of a payment method', async () => {
      expect(await ask({ paymentMethod: 'CASH' })).toMatchObject(listed(cash))
      expect(await ask({ paymentMethod: 'CARD_ON_RECEIPT' })).toMatchObject(
        listed(card),
      )
      expect(await ask({ paymentMethod: 'ONLINE' })).toMatchObject(
        listed(unpaid, paid),
      )
    })

    test('keeps the orders of a delivery method', async () => {
      expect(await ask({ deliveryMethod: 'COURIER' })).toMatchObject(
        listed(paid),
      )
      expect(await ask({ deliveryMethod: 'PICKUP' })).toMatchObject(
        listed(unpaid, card, cash),
      )
    })

    test('applies two filters together', async () => {
      const input = { paymentMethod: 'ONLINE', deliveryMethod: 'PICKUP' }

      expect(await ask(input)).toMatchObject(listed(unpaid))
    })

    test('takes null as no filter', async () => {
      const input = {
        paymentStatus: null,
        paymentMethod: null,
        deliveryMethod: null,
        sort: null,
      }

      expect(await ask(input)).toMatchObject(listed(unpaid, paid, card, cash))
    })
  })

  describe('sorting', () => {
    test('is by date without sort', async () => {
      const [first, second, third] = await placeThree()

      expect(await ask()).toMatchObject(listed(first, second, third))
    })

    test('goes by number in both directions', async () => {
      const [first, second, third] = await placeThree()

      await change(third, `created_at = now() + interval '90 minutes'`)

      expect(await ask({ sort: 'NUMBER_ASC' })).toMatchObject(
        listed(first, second, third),
      )
      expect(await ask({ sort: 'NUMBER_DESC' })).toMatchObject(
        listed(third, second, first),
      )
    })

    test('goes by the total the order shows, in both directions', async () => {
      const plain = await order()
      const [discounted, delivered, twoLines] = await placeThree()

      await query('update order_items set quantity = 2 where order_id = $1', [
        discounted,
      ])
      await change(discounted, 'promo_discount = 6000')
      await change(delivered, 'delivery_price = 1500')
      await addLine(twoLines, 'Forum', 2000)

      const ascending = [
        { id: plain, total: 9000 },
        { id: delivered, total: 10_500 },
        { id: twoLines, total: 11_000 },
        { id: discounted, total: 12_000 },
      ]

      expect(await ask({ sort: 'TOTAL_ASC' })).toMatchObject({
        data: { adminOrders: { items: ascending } },
      })
      expect(await ask({ sort: 'TOTAL_DESC' })).toMatchObject({
        data: { adminOrders: { items: ascending.toReversed() } },
      })
    })

    test.each(['TOTAL_ASC', 'TOTAL_DESC'])(
      'puts orders of one total by number, the newest first, with %s',
      async (sort) => {
        const [first, second, third] = await placeThree()

        expect(await ask({ sort })).toMatchObject(listed(third, second, first))
      },
    )

    test('gives one page of the sorted and filtered orders', async () => {
      const [first, second] = await placeThree()

      await change(first, 'delivery_price = 100')
      await change(second, `delivery_method = 'COURIER'`)

      const body = await ask({
        deliveryMethod: 'PICKUP',
        sort: 'TOTAL_ASC',
        page: 2,
        pageSize: 1,
      })

      expect(body).toMatchObject({
        data: { adminOrders: { total: 2, items: [{ id: first }] } },
      })
    })
  })

  describe('counts by status', () => {
    beforeEach(async () => {
      await order()
      const completed = await order()
      const cancelled = await order({ email: 'other@example.com' })
      const courier = await order()
      const sent = await order()

      await change(completed, `status = 'COMPLETED'`)
      await change(cancelled, `status = 'CANCELLED'`)
      await change(courier, `delivery_method = 'COURIER'`)
      await change(sent, `status = 'SENT'`)
    })

    test('counts every status', async () => {
      expect(await ask()).toMatchObject(counted(2, 1, 1, 1))
    })

    test('ignores the chosen status', async () => {
      const body = await ask({ status: 'COMPLETED' })

      expect(body).toMatchObject(counted(2, 1, 1, 1))
      expect(body).toMatchObject({ data: { adminOrders: { total: 1 } } })
    })

    test('follows the search', async () => {
      const input = { search: 'jane@', status: 'CANCELLED' }

      expect(await ask(input)).toMatchObject(counted(2, 1, 1, 0))
    })

    test('follows the filters', async () => {
      const input = { deliveryMethod: 'COURIER', status: 'COMPLETED' }

      expect(await ask(input)).toMatchObject(counted(1, 0, 0, 0))
    })

    test('gives zero of each when nothing is found', async () => {
      expect(await ask({ search: 'nobody' })).toMatchObject(counted(0, 0, 0, 0))
    })
  })

  describe('photos', () => {
    test('gives each pair the first ready photo, or null', async () => {
      await addPhotos()
      const id = await order()
      await addLine(id, 'Forum', 1000)

      const photo = { alt: 'b', sizes: [{ width: 360, height: 240 }] }

      expect(await ask()).toMatchObject({
        data: {
          adminOrders: {
            items: [
              {
                items: [
                  { name: 'Air Max', photo },
                  { name: 'Forum', photo: null },
                ],
              },
            ],
          },
        },
      })
    })

    test('reads the photos of a page with one query', async () => {
      await addPhotos()
      await order()
      await order()

      const find = jest.spyOn(
        app.get(ProductPhotosRepository),
        'findByProductIds',
      )

      await ask()

      expect(find).toHaveBeenCalledTimes(1)
    })
  })

  test('refuses a buyer who asks to filter and sort', async () => {
    const cookie = await registerCustomer(app, 'buyer@example.com', 'secret123')

    const body = await ask({ sort: 'TOTAL_ASC', search: 'jane' }, cookie)

    expect(body).toMatchObject(refusal('FORBIDDEN'))
  })
})
