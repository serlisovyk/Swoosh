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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { registerStaff } from '@tests/support/utils/journal.utils'
import { STATISTICS } from '@tests/support/utils/statistics.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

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

  function ask(cookie: string): Promise<unknown> {
    return askAs(app, cookie, STATISTICS, { days: 7 })
  }

  test('gives a guest, a buyer, a manager and an administrator the same', async () => {
    const [guest, ...others] = await Promise.all(cookies.map(ask))

    expect(guest).toHaveProperty('data.statistics.days.length', 7)
    expect(others).toEqual([guest, guest, guest])
  })

  test('allows 30 calls a minute from one address', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 30; call += 1) {
      expect(await ask('')).toHaveProperty('data.statistics')
    }

    expect(await ask('')).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
