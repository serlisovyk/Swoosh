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
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { ORDER } from '@tests/support/utils/individual-orders.constants'
import { registerStaff } from '@tests/support/utils/journal.utils'
import { REQUEST_KINDS } from '@tests/support/utils/requests.constants'
import {
  changeRequestNote,
  insertRequest,
  removeRequests,
  toExpectedCounts,
} from '@tests/support/utils/requests.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe.each(REQUEST_KINDS)('guest view of $title', (kind) => {
  let app: INestApplication
  let manager: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    acceptCaptcha()

    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
  })

  beforeEach(() => removeRequests(app))

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function read(
    input: object = {},
    fields = 'id createdAt status',
  ): Promise<unknown> {
    const query = `query ($input: GuestRequestsInput!) {
      ${kind.guestList}(input: $input) {
        total statusCounts { status count } items { ${fields} }
      }
    }`

    return sendQuery(app, query, { input })
  }

  function insert(name: string, status?: string): Promise<string> {
    return insertRequest(app, kind, { name, status })
  }

  function answer(total: number, counts: object, ...items: object[]): object {
    const statusCounts = toExpectedCounts(counts)

    return { data: { [kind.guestList]: { total, statusCounts, items } } }
  }

  test('gives the date and the status, and nothing personal', async () => {
    acceptEveryCall()

    const id = await insert('first')

    await changeRequestNote(app, manager, kind, id, {
      note: 'Call back',
      version: 1,
    })

    const body = await read()

    expect(body).toEqual(
      answer(
        1,
        { NEW: 1 },
        { id, createdAt: expect.any(String), status: 'NEW' },
      ),
    )

    for (const secret of [
      'first',
      ORDER.email,
      ORDER.phone,
      ORDER.message,
      'Call back',
    ]) {
      expect(JSON.stringify(body)).not.toContain(secret)
    }
  })

  test.each(['name', 'email', 'phone', 'message', 'note', 'noteVersion'])(
    'has no field %s',
    async (field) => {
      acceptEveryCall()

      expect(await read({}, field)).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
    },
  )

  test('is not searched', async () => {
    acceptEveryCall()

    expect(await read({ search: 'first' })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })

  test('leaves spam out without a status, in pages', async () => {
    acceptEveryCall()

    const first = await insert('first', 'CONTACTED')
    const second = await insert('second')
    const junk = await insert('junk', 'SPAM')

    const counts = { NEW: 1, CONTACTED: 1, SPAM: 1 }

    expect(await read({ pageSize: 1 }, 'id')).toEqual(
      answer(2, counts, { id: second }),
    )
    expect(await read({ pageSize: 1, page: 2 }, 'id')).toEqual(
      answer(2, counts, { id: first }),
    )
    expect(await read({ status: 'SPAM' }, 'id')).toEqual(
      answer(1, counts, { id: junk }),
    )
  })

  test('takes 30 calls a minute', async () => {
    for (let call = 0; call < 30; call += 1) {
      await read()
    }

    expect(await read()).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })

  test('opens no request by itself', async () => {
    acceptEveryCall()

    const id = await insert('first')
    const single = kind.guestList.slice(0, -1)
    const query = `query ($id: ID!) { ${single}(id: $id) { id } }`

    expect(await sendQuery(app, query, { id })).toMatchObject({
      errors: [{ extensions: { code: 'BAD_REQUEST' } }],
    })
  })
})
