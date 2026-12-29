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
import { REQUEST_KINDS } from '@tests/support/utils/requests.constants'
import {
  insertRequest,
  listRequests,
  readStatusCounts,
  removeRequests,
  toExpectedCounts,
} from '@tests/support/utils/requests.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe.each(REQUEST_KINDS)('list of $title', (kind) => {
  let app: INestApplication
  let manager: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    acceptCaptcha()

    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
  })

  beforeEach(async () => {
    acceptEveryCall()

    await removeRequests(app)

    await insertRequest(app, kind, {
      name: 'first',
      email: 'jane@example.com',
      phone: '12025550199',
    })
    await insertRequest(app, kind, {
      name: 'second',
      email: 'john_doe@example.com',
      status: 'CONTACTED',
    })
    await insertRequest(app, kind, { name: 'junk', status: 'SPAM' })
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function list(input: object = {}): Promise<unknown> {
    return listRequests(app, manager, kind, input)
  }

  function counts(input: object = {}): Promise<unknown> {
    return readStatusCounts(app, manager, kind, input)
  }

  function page(total: number, ...names: string[]): object {
    const items = names.map((name) => expect.objectContaining({ name }))

    return { data: { [kind.list]: { total, items } } }
  }

  function countsOf(expected: object): object {
    return { data: { [kind.list]: { statusCounts: expected } } }
  }

  test('leaves spam out without a status, also of the pages', async () => {
    expect(await list()).toEqual(page(2, 'second', 'first'))
    expect(await list({ status: null, pageSize: 1, page: 2 })).toEqual(
      page(2, 'first'),
    )
    expect(await list({ status: 'SPAM' })).toEqual(page(1, 'junk'))
  })

  test.each([
    ['a part of the name, in any case', 'FIR', ['first']],
    ['a part of the email, trimmed', '  john_ ', ['second']],
    ['a plain underscore', '_', ['second']],
    ['a plain percent sign', '%', []],
    ['nothing but spaces', '  ', ['second', 'first']],
    ['null', null, ['second', 'first']],
    ['the text of the request', 'Air Max', []],
    ['the name of spam', 'junk', []],
  ])('is searched by %s', async (_, search, names) => {
    expect(await list({ search })).toEqual(page(names.length, ...names))
  })

  test('is searched by the phone only where there is one', async () => {
    const names = kind.namesFoundByPhone

    expect(await list({ search: '0199' })).toEqual(page(names.length, ...names))
  })

  test('counts every status, spam too, whatever status is chosen', async () => {
    const all = toExpectedCounts({ NEW: 1, CONTACTED: 1, SPAM: 1 })

    expect(await counts()).toEqual(countsOf(all))
    expect(await counts({ status: 'CONTACTED' })).toEqual(countsOf(all))
  })

  test('counts under the search', async () => {
    const found = toExpectedCounts({ SPAM: 1 })

    expect(await counts({ search: 'junk' })).toEqual(countsOf(found))
  })

  test('refuses a search that is too long', async () => {
    expect(await list({ search: 'a'.repeat(255) })).toMatchObject(
      refusal('VALIDATION_FAILED', { search: 'TOO_LONG' }),
    )
  })
})
