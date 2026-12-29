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
import { JournalService } from '@/modules/platform/journal'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  askJournal,
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import {
  CHANGE_ORDER_NOTE,
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  PICKUP_ORDER,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { OVERDUE_AGE } from '@tests/support/utils/payments.constants'
import {
  ageOrders,
  fakeStripe,
  placeOnlineOrder,
  runPaymentsCheck,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('journal of orders', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await forgetJournal(app)
    await database.db.$client.query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function order(): Promise<string> {
    const input = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

    return placeOrder(app, size, input)
  }

  function change(id: string, input: object, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, CHANGE_ORDER_STATUS, { id, input })
  }

  test('records who moved an order and what the status was', async () => {
    const id = await order()
    const manager = await registerStaff(app, 'm@example.com', 'MANAGER')

    await change(id, { status: 'SENT' }, manager)

    expect(await askJournal(app, admin)).toEqual({
      data: {
        journal: {
          total: 1,
          items: [
            {
              id: expect.any(String),
              createdAt: expect.any(String),
              section: 'ORDERS',
              action: 'ORDER_STATUS_CHANGED',
              subjectId: id,
              subjectName: expect.stringMatching(/^\d+$/),
              author: {
                id: expect.any(String),
                name: 'm@example.com',
                role: 'MANAGER',
              },
              changes: [
                {
                  field: 'STATUS',
                  detail: null,
                  before: 'PROCESSING',
                  after: 'SENT',
                },
              ],
            },
          ],
        },
      },
    })
  })

  test('records a cancellation reason as a fact, without its text', async () => {
    const id = await order()

    await change(id, { status: 'CANCELLED', reason: 'Jane asked for it' })

    const [entry] = await readEntries(app, admin)

    expect(entry?.changes).toEqual([
      {
        field: 'STATUS',
        detail: null,
        before: 'PROCESSING',
        after: 'CANCELLED',
      },
      {
        field: 'CANCELLATION_REASON',
        detail: null,
        before: null,
        after: null,
      },
    ])
    expect(
      await selectRows(app, 'select changes::text from journal_entries'),
    ).not.toEqual([{ changes: expect.stringContaining('Jane') }])
  })

  test('records the cancellation of an unpaid order as of the shop', async () => {
    fakeStripe(app)
    const { id } = await placeOnlineOrder(app, size)
    await ageOrders(app, OVERDUE_AGE)

    await runPaymentsCheck(app)

    expect(await readEntries(app, admin)).toMatchObject([
      { subjectId: id, action: 'ORDER_STATUS_CHANGED', author: null },
    ])
  })

  test('writes nothing for a refused move', async () => {
    const id = await order()
    await change(id, { status: 'COMPLETED' })
    await forgetJournal(app)

    await change(id, { status: 'CANCELLED' })

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('keeps the status when the journal can not be written', async () => {
    const id = await order()
    jest
      .spyOn(app.get(JournalService), 'add')
      .mockRejectedValue(new Error('No journal'))

    const body = await change(id, { status: 'COMPLETED' })

    expect(body).toMatchObject(refusal('INTERNAL'))
    expect(await selectRows(app, 'select status from orders')).toEqual([
      { status: 'PROCESSING' },
    ])
  })

  test('gives the newest first, by page, person and order', async () => {
    const first = await order()
    const second = await order()
    const manager = await registerStaff(app, 'm@example.com', 'MANAGER')
    await change(first, { status: 'SENT' })
    await change(second, { status: 'SENT' }, manager)

    const entries = await readEntries(app, admin)
    const authorId = entries[0]?.author?.id

    expect(entries.map(({ subjectId }) => subjectId)).toEqual([second, first])
    expect(
      await askJournal(app, admin, { page: 2, pageSize: 1 }),
    ).toMatchObject({
      data: { journal: { total: 2, items: [{ subjectId: first }] } },
    })
    expect(await readEntries(app, admin, { authorId })).toMatchObject([
      { subjectId: second },
    ])
    expect(await readEntries(app, admin, { subjectId: first })).toMatchObject([
      { subjectId: first },
    ])
    expect(await readEntries(app, admin, { section: 'PRODUCTS' })).toEqual([])
  })

  test('keeps the entries of a removed account as they were', async () => {
    const id = await order()
    const manager = await registerStaff(app, 'm@example.com', 'MANAGER')
    await change(id, { status: 'SENT' }, manager)
    const [before] = await readEntries(app, admin)

    await database.db.$client.query(
      "delete from users where email = 'm@example.com'",
    )

    const authorId = before?.author?.id

    expect(await readEntries(app, admin, { authorId })).toEqual([before])
  })

  function writeNote(id: string, input: object): Promise<unknown> {
    return askAs(app, admin, CHANGE_ORDER_NOTE, { id, input })
  }

  test('records each change of a note, without its text', async () => {
    const id = await order()

    await writeNote(id, { note: 'Call Jane', version: 1 })
    await writeNote(id, { note: 'Call at noon', version: 2 })
    await writeNote(id, { note: null, version: 3 })

    const entry = {
      action: 'ORDER_NOTE_CHANGED',
      subjectId: id,
      author: { role: 'ADMIN' },
      changes: [{ field: 'NOTE', detail: null, before: null, after: null }],
    }

    expect(await readEntries(app, admin)).toMatchObject([entry, entry, entry])
  })

  test.each([
    ['saved unchanged', { note: 'Call first', version: 2 }],
    ['left out', { version: 2 }],
    ['of an old version', { note: 'Unseen', version: 1 }],
  ])('writes nothing for a note %s', async (_name, input) => {
    const id = await order()
    await writeNote(id, { note: 'Call first', version: 1 })
    await forgetJournal(app)

    await writeNote(id, input)

    expect(await readEntries(app, admin)).toEqual([])
  })

  test.each([
    ['a guest', false, 'UNAUTHORIZED'],
    ['a customer', true, 'FORBIDDEN'],
  ])('refuses %s', async (_name, isSigned, code) => {
    const cookie = isSigned
      ? await registerCustomer(app, 'u@example.com', 'secret123')
      : ''

    expect(await askJournal(app, cookie)).toMatchObject(refusal(code))
  })

  test.each([
    { authorId: 'nobody' },
    { subjectId: 'nothing' },
    { pageSize: 101 },
  ])('refuses %j', async (input) => {
    expect(await askJournal(app, admin, input)).toMatchObject(
      refusal('VALIDATION_FAILED'),
    )
  })
})
