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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { ORDER } from '@tests/support/utils/individual-orders.constants'
import { registerStaff } from '@tests/support/utils/journal.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { REQUEST_KINDS } from '@tests/support/utils/requests.constants'
import {
  insertRequest,
  readRequest,
  removeRequests,
} from '@tests/support/utils/requests.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe.each(REQUEST_KINDS)('one of $title', (kind) => {
  let app: INestApplication
  let manager: string
  let admin: string
  let buyer: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    acceptCaptcha()

    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
    admin = await registerStaff(app, 'a@example.com', 'ADMIN')
    buyer = await registerStaff(app, 'jane@example.com', 'USER')
  })

  beforeEach(async () => {
    acceptEveryCall()

    await removeRequests(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function read(id: string, cookie = manager): Promise<unknown> {
    return readRequest(app, cookie, kind, id)
  }

  test('is given to a manager and an administrator', async () => {
    const id = await insertRequest(app, kind, { name: 'first', status: 'SPAM' })

    const answer = {
      data: {
        [kind.single]: {
          id,
          name: 'first',
          email: ORDER.email,
          message: ORDER.message,
          status: 'SPAM',
          createdAt: expect.any(String),
        },
      },
    }

    expect(await read(id)).toEqual(answer)
    expect(await read(id, admin)).toEqual(answer)
  })

  test.each([
    ['a wrong', 'first', 'BAD_REQUEST'],
    ['an unknown', UNKNOWN_ID, 'NOT_FOUND'],
  ])('is not found by %s id', async (_, id, code) => {
    expect(await read(id)).toMatchObject(refusal(code))
  })

  test('is closed to a guest and a buyer', async () => {
    const id = await insertRequest(app, kind, { name: 'first' })

    expect(await read(id, '')).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await read(id, buyer)).toMatchObject(refusal('FORBIDDEN'))
  })
})
