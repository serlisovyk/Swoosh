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
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { registerStaff } from '@tests/support/utils/journal.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const OPERATIONS = [
  [
    'statistics',
    'query { statistics(days: 7) { days { date } totals { orderCount } } }',
  ],
  ['attention', 'query { attention { processingOrderCount } }'],
]

describe('who reads the statistics', () => {
  let app: INestApplication
  let cookies: string[]

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    acceptCaptcha()

    cookies = [
      '',
      await registerStaff(app, 'jane@example.com', 'USER'),
      await registerStaff(app, 'manager@example.com', 'MANAGER'),
      await registerStaff(app, 'admin@example.com', 'ADMIN'),
    ]

    jest.restoreAllMocks()
  })

  beforeEach(acceptEveryCall)

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  test.each(OPERATIONS)(
    'gives a guest, a buyer, a manager and an administrator the same %s',
    async (operation, query) => {
      const answers = await Promise.all(
        cookies.map((cookie) => askAs(app, cookie, query)),
      )

      const [guest] = answers

      expect(guest).toHaveProperty(`data.${operation}`)
      expect(answers).toEqual([guest, guest, guest, guest])
    },
  )

  test.each(OPERATIONS)(
    'allows 30 calls of %s a minute from one address',
    async (operation, query) => {
      jest.restoreAllMocks()

      for (let call = 0; call < 30; call += 1) {
        expect(await sendQuery(app, query)).toHaveProperty(`data.${operation}`)
      }

      expect(await sendQuery(app, query)).toMatchObject(
        refusal('TOO_MANY_REQUESTS'),
      )
    },
  )
})
