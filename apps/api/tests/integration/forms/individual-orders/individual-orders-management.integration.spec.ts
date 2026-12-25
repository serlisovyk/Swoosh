import type { INestApplication } from '@nestjs/common'
import {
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
import { createTestApp } from '@tests/support/utils/app.utils'
import {
  acceptCaptcha,
  sendWithCaptcha,
} from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { readIdByName, signInAs } from '@tests/support/utils/forms.utils'
import { CREATE, ORDER } from '@tests/support/utils/individual-orders.constants'
import { readIndividualOrders } from '@tests/support/utils/individual-orders.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'

const LIST = `query ($input: IndividualOrdersInput!) {
  individualOrders(input: $input) {
    total
    items { name phone email message status createdAt }
  }
}`

const LIST_IDS = `query {
  individualOrders(input: {}) { items { id } }
}`

const CHANGE_STATUS = `mutation ($id: ID!, $input: IndividualOrderStatusInput!) {
  changeIndividualOrderStatus(id: $id, input: $input) { name status }
}`

const DELETE = 'mutation ($id: ID!) { deleteIndividualOrder(id: $id) }'

function page(total: number, ...names: string[]): object {
  return {
    data: {
      individualOrders: { total, items: names.map((name) => ({ name })) },
    },
  }
}

describe('individual orders', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()
  })

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await database.db.$client.query('delete from pgboss.job')
    await database.db.$client.query('delete from individual_orders')
    await database.db.$client.query('delete from users')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  function send(input: object = ORDER): Promise<unknown> {
    return sendWithCaptcha(app, CREATE, { input })
  }

  function readOrders(): Promise<unknown[]> {
    return readIndividualOrders(database)
  }

  function signIn(role: string): Promise<string> {
    return signInAs(app, role)
  }

  function list(cookie: string, input: object = {}): Promise<unknown> {
    return askAs(app, cookie, LIST, { input })
  }

  async function insertOrders(...names: string[]): Promise<void> {
    for (const name of names) {
      await database.db.$client.query(
        'insert into individual_orders (name, phone, email) values ($1, $2, $3)',
        [name, ORDER.phone, ORDER.email],
      )
    }
  }

  async function setStatus(name: string, status: string): Promise<void> {
    await database.db.$client.query(
      'update individual_orders set status = $2 where name = $1',
      [name, status],
    )
  }

  function readId(name: string): Promise<string> {
    return readIdByName(database, 'individual_orders', name)
  }

  function changeStatus(
    cookie: string,
    id: string,
    status: string,
  ): Promise<unknown> {
    return askAs(app, cookie, CHANGE_STATUS, { id, input: { status } })
  }

  describe.each(['MANAGER', 'ADMIN'])('for the role %s', (role) => {
    let cookie: string

    beforeEach(async () => {
      cookie = await signIn(role)
    })

    test('shows what a guest sent, as new', async () => {
      await send()

      expect(await list(cookie)).toEqual({
        data: {
          individualOrders: {
            total: 1,
            items: [{ ...ORDER, status: 'NEW', createdAt: expect.any(String) }],
          },
        },
      })
    })

    test('moves a request from any status to any other', async () => {
      await insertOrders('first', 'second')

      const id = await readId('first')

      for (const status of [
        'IN_PROGRESS',
        'CONTACTED',
        'COMPLETED',
        'SPAM',
        'ARCHIVED',
        'NEW',
      ]) {
        expect(await changeStatus(cookie, id, status)).toEqual({
          data: { changeIndividualOrderStatus: { name: 'first', status } },
        })
        expect(await list(cookie, { status })).toMatchObject({
          data: {
            individualOrders: {
              items: expect.arrayContaining([
                expect.objectContaining({ name: 'first' }),
              ]),
            },
          },
        })
      }

      expect(await readOrders()).toContainEqual(
        expect.objectContaining({ name: 'second', status: 'NEW' }),
      )
    })

    test('deletes a request once', async () => {
      await insertOrders('first', 'second')

      const id = await readId('first')

      expect(await askAs(app, cookie, DELETE, { id })).toEqual({
        data: { deleteIndividualOrder: true },
      })
      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal('NOT_FOUND'),
      )
      expect(await list(cookie)).toMatchObject(page(1, 'second'))
    })
  })

  describe('list', () => {
    let cookie: string

    beforeEach(async () => {
      cookie = await signIn('MANAGER')
    })

    test('is empty before the first request', async () => {
      expect(await list(cookie)).toEqual(page(0))
    })

    test('gives the newest first, in pages', async () => {
      await insertOrders('first', 'second', 'third')

      expect(await list(cookie, { pageSize: 2 })).toMatchObject(
        page(3, 'third', 'second'),
      )
      expect(await list(cookie, { page: 2, pageSize: 2 })).toMatchObject(
        page(3, 'first'),
      )
    })

    test('keeps the order of requests of the same moment', async () => {
      await insertOrders('first', 'second', 'third')

      await database.db.$client.query(`
        update individual_orders set created_at = now(), id = case name
          when 'first' then '00000000-0000-4000-8000-000000000001'::uuid
          when 'second' then '00000000-0000-4000-8000-000000000002'::uuid
          else '00000000-0000-4000-8000-000000000003'::uuid
        end
      `)

      expect(await list(cookie)).toMatchObject(
        page(3, 'third', 'second', 'first'),
      )
    })

    test('leaves the requests of one status', async () => {
      await insertOrders('first', 'second', 'third')
      await setStatus('first', 'SPAM')
      await setStatus('third', 'SPAM')

      expect(await list(cookie, { status: 'SPAM', pageSize: 1 })).toMatchObject(
        page(2, 'third'),
      )
      expect(await list(cookie, { status: 'NEW' })).toMatchObject(
        page(1, 'second'),
      )
      expect(await list(cookie, { status: null })).toMatchObject(
        page(3, 'third', 'second', 'first'),
      )
    })

    test('refuses a status that does not exist', async () => {
      expect(await list(cookie, { status: 'DONE' })).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
    })

    test.each([
      ['a wrong', 'first', 'BAD_REQUEST'],
      ['an unknown', UNKNOWN_ID, 'NOT_FOUND'],
    ])('neither changes nor deletes by %s id', async (_, id, code) => {
      await insertOrders('first')

      expect(await changeStatus(cookie, id, 'SPAM')).toMatchObject(
        refusal(code),
      )
      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal(code),
      )
      expect(await readOrders()).toMatchObject([{ status: 'NEW' }])
    })

    test('does not set a status that does not exist', async () => {
      await insertOrders('first')

      const id = await readId('first')

      expect(await changeStatus(cookie, id, 'DONE')).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
      expect(await readOrders()).toMatchObject([{ status: 'NEW' }])
    })

    test('refuses a page that is too large', async () => {
      expect(await list(cookie, { pageSize: 101 })).toMatchObject(
        refusal('VALIDATION_FAILED', { pageSize: 'INVALID' }),
      )
    })
  })

  describe.each([
    ['a guest', undefined, 'UNAUTHORIZED'],
    ['a customer', 'USER', 'FORBIDDEN'],
  ])('for %s', (_, role, code) => {
    let cookie: string

    beforeEach(async () => {
      cookie = role ? await signIn(role) : ''

      await insertOrders('first')
    })

    test('shows nothing', async () => {
      expect(await askAs(app, cookie, LIST_IDS)).toMatchObject(refusal(code))
    })

    test('changes no status', async () => {
      const id = await readId('first')

      expect(await changeStatus(cookie, id, 'SPAM')).toMatchObject(
        refusal(code),
      )
      expect(await readOrders()).toMatchObject([{ status: 'NEW' }])
    })

    test('deletes nothing', async () => {
      const id = await readId('first')

      expect(await askAs(app, cookie, DELETE, { id })).toMatchObject(
        refusal(code),
      )
      expect(await readOrders()).toHaveLength(1)
    })
  })
})
