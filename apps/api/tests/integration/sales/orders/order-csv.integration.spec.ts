import { Logger, type INestApplication } from '@nestjs/common'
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
import { OrdersRepository } from '@/modules/sales/orders/orders.repository'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { readCsvLines } from '@tests/support/utils/csv.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDERS,
  ADMIN_ORDERS_CSV,
  INSERT_PLAIN_ITEMS,
  INSERT_PLAIN_ORDERS,
  ORDERS_CSV_HEADINGS,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const MARK = '\uFEFF'

describe('the orders as CSV', () => {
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

  async function signUp(role: string): Promise<string> {
    const email = 'staff@example.com'

    const cookie = await registerCustomer(app, email, 'secret123')

    await query(`update users set role = '${role}' where email = '${email}'`)

    return cookie
  }

  function ask(
    input: object = {},
    separator = 'COMMA',
    cookie = admin,
  ): Promise<unknown> {
    return askAs(app, cookie, ADMIN_ORDERS_CSV, { input, separator })
  }

  async function readLines(
    input: object = {},
    separator = 'COMMA',
  ): Promise<string[]> {
    return readCsvLines(await ask(input, separator))
  }

  async function findStart(id: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ start: string }>(
      `select number || ',' ||
       to_char(created_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as start
       from orders where id = $1`,
      [id],
    )

    return rows[0]?.start ?? ''
  }

  test('writes an order that is picked up in a shop', async () => {
    const id = await order({ comment: 'Call me, please' })
    const { rows } = await database.db.$client.query<{ place: string }>(
      `select shop_name || ', ' || shop_address as place from orders`,
    )

    const [headings, row] = await readLines()

    expect(headings).toBe(ORDERS_CSV_HEADINGS)
    expect(row).toBe(
      `${await findStart(id)},Processing,In cash on receipt,,Pickup,Jane,Doe,` +
        `jane@example.com,'12025550123,"${rows[0]?.place}",` +
        `"Air Max, White, 42.5 x 1",1,120.00,30.00,,0.00,0.00,90.00,` +
        `"Call me, please"`,
    )
  })

  test('writes an address, a payment and a promo code', async () => {
    const id = await order()

    await query(
      `update orders set delivery_method = 'COURIER', status = 'SENT',
       payment_method = 'ONLINE', payment_status = 'PAID', shop_name = null,
       shop_address = null, company = '=Acme', region = 'Illinois',
       city = 'Springfield', street = 'Main Street', house = '1',
       postal_code = '62701', promo_code = 'SALE', promo_discount = 900,
       delivery_price = 500, first_name = '=1+1'`,
    )

    const [, row] = await readLines()

    expect(row).toBe(
      `${await findStart(id)},Sent,Online by card,Paid,Courier,'=1+1,Doe,` +
        `jane@example.com,'12025550123,` +
        `"'=Acme, Main Street, 1, Springfield, Illinois, 62701",` +
        `"Air Max, White, 42.5 x 1",1,120.00,30.00,SALE,9.00,5.00,86.00,`,
    )
  })

  test('says that a pickup order is ready for pickup', async () => {
    await order()
    await query(`update orders set status = 'SENT'`)

    const [, row] = await readLines()

    expect(row).toContain(',Ready for pickup,')
  })

  test('writes the amounts with a comma after a semicolon', async () => {
    await order()

    const [headings, row] = await readLines({}, 'SEMICOLON')

    expect(headings).toContain('Number;Placed (UTC);Status')
    expect(row).toContain(';Air Max, White, 42.5 x 1;1;120,00;30,00;')
  })

  test('has the orders of the filtered list in its order', async () => {
    await order()
    await order({ email: 'other@example.com' })
    const cancelled = await order()
    await order()
    await query(
      `update orders set status = 'CANCELLED' where id = '${cancelled}'`,
    )

    const input = { status: 'PROCESSING', sort: 'NUMBER_ASC' }

    const [, ...rows] = await readLines(input)

    const items = rows.map((row) => ({ number: Number(row.split(',')[0]) }))

    const list = await askAs(app, admin, ADMIN_ORDERS, {
      input: { ...input, page: 1, pageSize: 20 },
    })

    expect(items).toHaveLength(3)
    expect(list).toMatchObject({ data: { adminOrders: { items } } })
  })

  test('has the orders of every page of the list', async () => {
    await query(INSERT_PLAIN_ORDERS, [1001])
    await query(INSERT_PLAIN_ITEMS)

    const [, ...rows] = await readLines()

    expect(rows).toHaveLength(1001)
    expect(rows.every((row) => row.includes(', White, 42 x 1",1,90.00,'))).toBe(
      true,
    )
  })

  test('takes no page', async () => {
    expect(await ask({ page: 1 })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test('gives only the headings when nothing is found', async () => {
    await order()

    expect(await readLines({ search: 'nobody' })).toEqual([ORDERS_CSV_HEADINGS])
  })

  test('gives no file of more than 10000 orders', async () => {
    await query(INSERT_PLAIN_ORDERS, [10_001])

    expect(await ask()).toMatchObject(
      refusal('VALIDATION_FAILED', { input: 'TOO_LONG' }),
    )
  })

  test('gives a file of 10000 orders, counted under the filters', async () => {
    await query(INSERT_PLAIN_ORDERS, [10_001])
    await query(
      `update orders set status = 'CANCELLED'
       where number = (select max(number) from orders)`,
    )

    const lines = await readLines({ status: 'PROCESSING' })

    expect(lines).toHaveLength(10_001)
  })

  test('leaves out an order placed while the file is made', async () => {
    await query(INSERT_PLAIN_ORDERS, [1])
    await query(INSERT_PLAIN_ITEMS)

    const repository = app.get(OrdersRepository)
    const count = repository.count.bind(repository)

    jest.spyOn(repository, 'count').mockImplementation(async (...args) => {
      const total = await count(...args)

      await query(INSERT_PLAIN_ORDERS, [1])

      return total
    })

    expect(await readLines()).toHaveLength(2)
  })

  test('tells the log who took how many orders, never what is in them', async () => {
    const log = jest.spyOn(Logger.prototype, 'log')
    await order()

    await readLines()

    const { rows } = await database.db.$client.query<{ id: string }>(
      `select id from users where email = 'admin@example.com'`,
    )

    expect(log).toHaveBeenCalledWith('Orders were downloaded', {
      userId: rows[0]?.id,
      count: 1,
    })
    expect(JSON.stringify(log.mock.calls)).not.toContain('Jane')
  })

  test('lets a manager take the file', async () => {
    const manager = await signUp('MANAGER')

    expect(await ask({}, 'COMMA', manager)).toMatchObject({
      data: { adminOrdersCsv: `${MARK}${ORDERS_CSV_HEADINGS}\r\n` },
    })
  })

  test('refuses a buyer', async () => {
    const buyer = await signUp('USER')

    expect(await ask({}, 'COMMA', buyer)).toMatchObject(refusal('FORBIDDEN'))
  })

  test('refuses a guest', async () => {
    expect(await ask({}, 'COMMA', '')).toMatchObject(refusal('UNAUTHORIZED'))
  })

  test('allows 5 files a minute', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 4; call += 1) await ask()

    expect(await readLines()).toEqual([ORDERS_CSV_HEADINGS])

    expect(await ask()).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS' } }],
    })
  })
})
