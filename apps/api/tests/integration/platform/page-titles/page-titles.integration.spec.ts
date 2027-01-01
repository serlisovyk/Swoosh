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
import { startInTurnWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'
import { runSql } from '@tests/support/utils/shop.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PAGE_TITLES = '{ pageTitles { page title description } }'

const UPDATE_PAGE_TITLE = `mutation ($input: PageTitleInput!) {
  updatePageTitle(input: $input) { page title description }
}`

const PAGES = [
  'HOME',
  'CATALOG',
  'BLOG',
  'ABOUT',
  'DELIVERY',
  'CONTACTS',
  'CUSTOM_ORDER',
  'PRIVACY',
]

const EMPTY_DELIVERY = { page: 'DELIVERY', title: '', description: '' }

const DELIVERY = {
  page: 'DELIVERY',
  title: 'Delivery to your door',
  description: 'By courier or free from a shop.',
}

describe('titles of the pages', () => {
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

    await runSql(app, "update page_titles set title = '', description = ''")
  })

  afterAll(() => app.close())

  function update(input: object): Promise<unknown> {
    return askAs(app, admin, UPDATE_PAGE_TITLE, { input })
  }

  test('gives anyone the eight pages, empty at the start', async () => {
    const pageTitles = PAGES.map((page) => ({
      page,
      title: '',
      description: '',
    }))

    expect(await sendQuery(app, PAGE_TITLES)).toEqual({ data: { pageTitles } })
  })

  test('saves both texts of one page and writes what changed', async () => {
    const reply = await update(DELIVERY)

    expect(reply).toEqual({ data: { updatePageTitle: DELIVERY } })
    expect(await sendQuery(app, PAGE_TITLES)).toMatchObject({
      data: {
        pageTitles: expect.arrayContaining([
          DELIVERY,
          { page: 'HOME', title: '', description: '' },
        ]),
      },
    })
    expect(await readEntries(app, admin)).toMatchObject([
      {
        section: 'SHOP',
        action: 'PAGE_TITLE_CHANGED',
        subjectName: 'Delivery',
        changes: [
          { field: 'TITLE', before: null, after: DELIVERY.title },
          { field: 'DESCRIPTION', before: null, after: null },
        ],
      },
    ])
  })

  test.each([
    [
      { ...DELIVERY, title: '' },
      [{ field: 'TITLE', before: DELIVERY.title, after: null }],
    ],
    [
      { ...DELIVERY, description: '' },
      [{ field: 'DESCRIPTION', before: null, after: null }],
    ],
  ])('clears one text and keeps the other', async (input, changes) => {
    await update(DELIVERY)
    await forgetJournal(app)

    const reply = await update(input)

    expect(reply).toEqual({ data: { updatePageTitle: input } })
    expect(await readEntries(app, admin)).toMatchObject([{ changes }])
  })

  test('cuts the spaces around a text, and spaces alone are empty', async () => {
    const input = { ...DELIVERY, title: '  Delivery  ', description: '   ' }

    const reply = await update(input)

    expect(reply).toEqual({
      data: {
        updatePageTitle: { ...input, title: 'Delivery', description: '' },
      },
    })
  })

  test('keeps the signs of markup and quotes as they are', async () => {
    const input = { ...DELIVERY, title: '<b>"Fast" & \'free\'</b>' }

    const reply = await update(input)

    expect(reply).toEqual({ data: { updatePageTitle: input } })
  })

  test('writes nothing about a change without a difference', async () => {
    await update(DELIVERY)
    await forgetJournal(app)

    await update({ ...DELIVERY, title: ` ${DELIVERY.title} ` })

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('takes texts of the longest length', async () => {
    const input = {
      page: 'HOME',
      title: 'a'.repeat(100),
      description: 'b'.repeat(300),
    }

    expect(await update(input)).toEqual({ data: { updatePageTitle: input } })
  })

  test.each([
    [
      { title: 'a'.repeat(101), description: 'b'.repeat(301) },
      { title: 'TOO_LONG', description: 'TOO_LONG' },
    ],
    [
      { title: 'Two\nlines', description: 'Two\r\nlines' },
      { title: 'INVALID', description: 'INVALID' },
    ],
  ])('refuses wrong texts', async (texts, fields) => {
    const reply = await update({ ...DELIVERY, ...texts })

    expect(reply).toMatchObject(refusal('VALIDATION_FAILED', fields))
    expect(await readEntries(app, admin)).toEqual([])
  })

  test('refuses a page that is not on the list', async () => {
    const reply = await update({ ...DELIVERY, page: 'CART' })

    expect(reply).toMatchObject({
      errors: [
        {
          message: expect.stringContaining('"SitePage"'),
          extensions: { code: 'BAD_REQUEST' },
        },
      ],
    })
  })

  test('writes the text before each of two changes made at once', async () => {
    await startInTurnWhileLocked(
      app.get(DatabaseService),
      'select from page_titles for update',
      () => update({ ...DELIVERY, title: 'One' }),
      () => update({ ...DELIVERY, title: 'Two' }),
    )

    expect(await readEntries(app, admin)).toMatchObject([
      { changes: [{ field: 'TITLE', before: 'One', after: 'Two' }] },
      { changes: [{ field: 'TITLE', before: null, after: 'One' }, {}] },
    ])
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

    const reply = await askAs(app, cookie, UPDATE_PAGE_TITLE, {
      input: DELIVERY,
    })

    expect(reply).toMatchObject(refusal(code))
    expect(await sendQuery(app, PAGE_TITLES)).toMatchObject({
      data: { pageTitles: expect.arrayContaining([EMPTY_DELIVERY]) },
    })
  })
})
