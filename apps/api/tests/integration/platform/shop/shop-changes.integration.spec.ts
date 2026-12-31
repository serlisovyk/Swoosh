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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'
import {
  CENTRAL_SHOP_ID,
  CREATE_PICKUP_SHOP,
  GARDEN_SHOP_ID,
  SET_PICKUP_SHOP_OPEN,
  UPDATE_DELIVERY_PRICES,
  UPDATE_PICKUP_SHOP,
  UPDATE_SHOP_CONTACTS,
} from '@tests/support/utils/shop.constants'
import { restoreShopData, runSql } from '@tests/support/utils/shop.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const UNKNOWN_SHOP_ID = '00000000-0000-4000-8000-000000000000'

const CONTACTS = { phone: '+1 (202) 555-0100', email: 'shop@example.com' }

const PRICES = { courierPrice: 0, freeCourierFrom: 20_000 }

const NEW_SHOP = {
  name: 'Swoosh Harbour',
  address: '7 Harbour Street',
  openingHours: 'Daily from 9 AM to 8 PM',
}

const CENTRAL_SHOP = {
  name: 'Swoosh Central',
  address: '12 Central Street',
  openingHours: 'Daily from 10 AM to 10 PM',
}

describe('changes of the data of the shop', () => {
  let app: INestApplication
  let admin: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await forgetJournal(app)
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await restoreShopData(app)
    await runSql(app, 'delete from pickup_shops where id <> all($1)', [
      [CENTRAL_SHOP_ID, GARDEN_SHOP_ID],
    ])
  })

  afterAll(() => app.close())

  function ask(query: string, variables: object): Promise<unknown> {
    return askAs(app, admin, query, variables)
  }

  function setOpen(id: string, isOpen: boolean): Promise<unknown> {
    return ask(SET_PICKUP_SHOP_OPEN, { id, isOpen })
  }

  test('replaces the contacts and writes what changed', async () => {
    const reply = await ask(UPDATE_SHOP_CONTACTS, { input: CONTACTS })

    expect(reply).toEqual({ data: { updateShopContacts: CONTACTS } })
    expect(await readEntries(app, admin)).toMatchObject([
      {
        action: 'SHOP_CONTACTS_CHANGED',
        subjectName: 'Contacts',
        changes: [
          { field: 'PHONE', before: '555-0147', after: CONTACTS.phone },
          {
            field: 'EMAIL',
            before: 'hello@example.com',
            after: CONTACTS.email,
          },
        ],
      },
    ])
  })

  test('replaces the prices and writes what changed', async () => {
    const reply = await ask(UPDATE_DELIVERY_PRICES, { input: PRICES })

    expect(reply).toEqual({ data: { updateDeliveryPrices: PRICES } })
    expect(await readEntries(app, admin)).toMatchObject([
      {
        action: 'DELIVERY_PRICES_CHANGED',
        subjectName: 'Delivery prices',
        changes: [
          { field: 'COURIER_PRICE', before: '1000', after: '0' },
          { field: 'FREE_COURIER_FROM', before: '15000', after: '20000' },
        ],
      },
    ])
  })

  test('creates an open shop and writes its entry', async () => {
    const reply = await ask(CREATE_PICKUP_SHOP, { input: NEW_SHOP })

    expect(reply).toMatchObject({
      data: { createPickupShop: { ...NEW_SHOP, isOpen: true } },
    })
    expect(await readEntries(app, admin)).toMatchObject([
      {
        action: 'PICKUP_SHOP_CREATED',
        subjectName: NEW_SHOP.name,
        changes: [],
      },
    ])
  })

  test('replaces the values of a shop and writes what changed', async () => {
    const input = { ...CENTRAL_SHOP, name: 'Swoosh Park' }

    await ask(UPDATE_PICKUP_SHOP, { id: CENTRAL_SHOP_ID, input })

    expect(await readEntries(app, admin)).toMatchObject([
      {
        action: 'PICKUP_SHOP_CHANGED',
        subjectId: CENTRAL_SHOP_ID,
        subjectName: 'Swoosh Park',
        changes: [
          { field: 'NAME', before: 'Swoosh Central', after: 'Swoosh Park' },
        ],
      },
    ])
  })

  test('closes a shop, opens it again and writes both', async () => {
    const closed = await setOpen(CENTRAL_SHOP_ID, false)
    const opened = await setOpen(CENTRAL_SHOP_ID, true)

    expect(closed).toMatchObject({
      data: { setPickupShopOpen: { isOpen: false } },
    })
    expect(opened).toMatchObject({
      data: { setPickupShopOpen: { isOpen: true } },
    })
    expect(await readEntries(app, admin)).toMatchObject([
      { changes: [{ field: 'IS_OPEN', before: 'false', after: 'true' }] },
      { changes: [{ field: 'IS_OPEN', before: 'true', after: 'false' }] },
    ])
  })

  test('writes nothing about a change without a difference', async () => {
    await ask(UPDATE_SHOP_CONTACTS, {
      input: { phone: '555-0147', email: 'hello@example.com' },
    })
    await ask(UPDATE_DELIVERY_PRICES, {
      input: { courierPrice: 1000, freeCourierFrom: 15_000 },
    })
    await ask(UPDATE_PICKUP_SHOP, { id: CENTRAL_SHOP_ID, input: CENTRAL_SHOP })
    await setOpen(CENTRAL_SHOP_ID, true)

    expect(await readEntries(app, admin)).toEqual([])
  })

  test.each([
    ['a new shop', CREATE_PICKUP_SHOP, {}],
    ['another shop', UPDATE_PICKUP_SHOP, { id: GARDEN_SHOP_ID }],
  ])('refuses a taken name for %s', async (_, query, variables) => {
    const input = { ...NEW_SHOP, name: 'Swoosh Central' }

    const reply = await ask(query, { ...variables, input })

    expect(reply).toMatchObject(refusal('VALIDATION_FAILED', { name: 'TAKEN' }))
    expect(await readEntries(app, admin)).toEqual([])
  })

  test.each([
    [
      UPDATE_SHOP_CONTACTS,
      { phone: 'call us', email: 'shop' },
      { phone: 'INVALID', email: 'INVALID' },
    ],
    [
      UPDATE_SHOP_CONTACTS,
      { ...CONTACTS, phone: '1'.repeat(31) },
      { phone: 'TOO_LONG' },
    ],
    [
      UPDATE_DELIVERY_PRICES,
      { courierPrice: -1, freeCourierFrom: -1 },
      { courierPrice: 'INVALID', freeCourierFrom: 'INVALID' },
    ],
    [
      CREATE_PICKUP_SHOP,
      { name: ' ', address: 'a'.repeat(201), openingHours: 'Daily\nfrom 9' },
      { name: 'REQUIRED', address: 'TOO_LONG', openingHours: 'INVALID' },
    ],
  ])('refuses wrong values', async (query, input, fields) => {
    const reply = await ask(query, { input })

    expect(reply).toMatchObject(refusal('VALIDATION_FAILED', fields))
  })

  test.each([
    [UPDATE_PICKUP_SHOP, { id: UNKNOWN_SHOP_ID, input: NEW_SHOP }],
    [SET_PICKUP_SHOP_OPEN, { id: UNKNOWN_SHOP_ID, isOpen: false }],
  ])('answers that there is no such shop', async (query, variables) => {
    expect(await ask(query, variables)).toMatchObject(refusal('NOT_FOUND'))
  })

  test('keeps the last open shop open', async () => {
    await setOpen(GARDEN_SHOP_ID, false)

    const reply = await setOpen(CENTRAL_SHOP_ID, false)

    expect(reply).toMatchObject(refusal('CONFLICT'))
    expect(await readEntries(app, admin)).toHaveLength(1)
  })

  test('closes one of the last two shops closed at once', async () => {
    const results = await startWhileLocked(
      app.get(DatabaseService),
      'select from pickup_shops for update',
      () => setOpen(CENTRAL_SHOP_ID, false),
      () => setOpen(GARDEN_SHOP_ID, false),
    )

    const replies = results.map((result): unknown =>
      result.status === 'fulfilled' ? result.value : result.reason,
    )

    const refused = replies.find(
      (reply) =>
        typeof reply === 'object' && reply !== null && 'errors' in reply,
    )

    expect(refused).toMatchObject(refusal('CONFLICT'))
    expect(await sendQuery(app, '{ delivery { shops { id } } }')).toMatchObject(
      {
        data: { delivery: { shops: [expect.anything()] } },
      },
    )
    expect(await readEntries(app, admin)).toHaveLength(1)
  })

  test.each([
    ['a guest', async () => '', 'UNAUTHORIZED'],
    [
      'a buyer',
      () => registerCustomer(app, 'jane@example.com', 'secret123'),
      'FORBIDDEN',
    ],
    [
      'a manager',
      () => registerStaff(app, 'mary@example.com', 'MANAGER'),
      'FORBIDDEN',
    ],
  ])('lets %s change nothing', async (_, signIn, code) => {
    const cookie = await signIn()
    const id = CENTRAL_SHOP_ID

    const replies = await Promise.all([
      askAs(app, cookie, UPDATE_SHOP_CONTACTS, { input: CONTACTS }),
      askAs(app, cookie, UPDATE_DELIVERY_PRICES, { input: PRICES }),
      askAs(app, cookie, CREATE_PICKUP_SHOP, { input: NEW_SHOP }),
      askAs(app, cookie, UPDATE_PICKUP_SHOP, { id, input: NEW_SHOP }),
      askAs(app, cookie, SET_PICKUP_SHOP_OPEN, { id, isOpen: false }),
    ])

    for (const reply of replies) expect(reply).toMatchObject(refusal(code))

    expect(await sendQuery(app, '{ delivery { courierPrice } }')).toEqual({
      data: { delivery: { courierPrice: 1000 } },
    })
  })
})
