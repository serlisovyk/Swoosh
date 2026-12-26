import { Logger, type INestApplication } from '@nestjs/common'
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
import { JobsService } from '@/common/jobs'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import {
  EMAIL,
  ME,
  PASSWORD,
} from '@tests/support/utils/email-confirmation.constants'
import { createJobsApp } from '@tests/support/utils/jobs.utils'

describe('the message about a registration', () => {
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
    await database.db.$client.query('delete from users')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await database.db.$client.query('delete from pgboss.job')

    await app.close()
  })

  test('is queued, without the name and the email', async () => {
    await registerCustomer(app, EMAIL, PASSWORD)

    const { rows } = await database.db.$client.query(
      "select data from pgboss.job where name = 'send-telegram-message'",
    )

    expect(rows).toEqual([{ data: { text: '👤 New user registered' } }])
  })

  test('does not stop a registration when it can not be queued', async () => {
    const error = new Error('the queue is down')
    jest.spyOn(app.get(JobsService), 'add').mockRejectedValue(error)
    const log = jest.spyOn(Logger.prototype, 'error')

    const cookie = await registerCustomer(app, EMAIL, PASSWORD)

    expect(await askAs(app, cookie, ME)).toMatchObject({
      data: { me: { email: EMAIL } },
    })
    expect(log).toHaveBeenCalledWith(
      'The registration message was not queued',
      error,
    )
  })
})
