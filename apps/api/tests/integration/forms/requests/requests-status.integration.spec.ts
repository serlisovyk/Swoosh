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
import { registerStaff } from '@tests/support/utils/journal.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { REQUEST_KINDS } from '@tests/support/utils/requests.constants'
import {
  changeRequestStatus,
  insertRequest,
  listRequests,
  removeRequests,
} from '@tests/support/utils/requests.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe.each(REQUEST_KINDS)('status of $title', (kind) => {
  let app: INestApplication
  let manager: string
  let buyer: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    acceptCaptcha()

    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
    buyer = await registerStaff(app, 'jane@example.com', 'USER')
  })

  beforeEach(async () => {
    acceptEveryCall()

    await removeRequests(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function change(id: string, status: string, cookie = manager) {
    return changeRequestStatus(app, cookie, kind, id, status)
  }

  function list(input: object = {}): Promise<unknown> {
    return listRequests(app, manager, kind, input)
  }

  function page(total: number, ...items: object[]): object {
    return { data: { [kind.list]: { total, items } } }
  }

  test('is new at first and moves to any other', async () => {
    const id = await insertRequest(app, kind, { name: 'first' })

    expect(await list()).toEqual(page(1, { name: 'first', status: 'NEW' }))

    for (const status of ['COMPLETED', 'NEW', 'ARCHIVED', 'CONTACTED']) {
      expect(await change(id, status)).toEqual({
        data: { [kind.changeStatus]: { name: 'first', status } },
      })
    }
  })

  test('narrows the list', async () => {
    await insertRequest(app, kind, { name: 'first', status: 'CONTACTED' })
    await insertRequest(app, kind, { name: 'second' })

    expect(await list({ status: 'CONTACTED' })).toEqual(
      page(1, { name: 'first', status: 'CONTACTED' }),
    )
  })

  test.each([
    ['a wrong id', 'first', 'SPAM', 'BAD_REQUEST'],
    ['an unknown id', UNKNOWN_ID, 'SPAM', 'NOT_FOUND'],
    ['a status that does not exist', UNKNOWN_ID, 'DONE', 'BAD_REQUEST'],
  ])('refuses %s', async (_, id, status, code) => {
    await insertRequest(app, kind, { name: 'first' })

    expect(await change(id, status)).toMatchObject({
      errors: [{ extensions: { code } }],
    })
    expect(await list()).toEqual(page(1, { name: 'first', status: 'NEW' }))
  })

  test('is closed to a guest and a buyer', async () => {
    const id = await insertRequest(app, kind, { name: 'first' })

    expect(await change(id, 'SPAM', '')).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await change(id, 'SPAM', buyer)).toMatchObject(refusal('FORBIDDEN'))
    expect(await list()).toEqual(page(1, { name: 'first', status: 'NEW' }))
  })
})
