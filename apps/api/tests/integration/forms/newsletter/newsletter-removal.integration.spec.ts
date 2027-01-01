import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { forgetJournal, readEntries } from '@tests/support/utils/journal.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { setRole } from '@tests/support/utils/products.utils'

const DELETE = 'mutation ($id: ID!) { deleteNewsletterSubscription(id: $id) }'

const SUBSCRIBE = `mutation ($input: NewsletterSubscriptionInput!) {
  subscribeToNewsletter(input: $input)
}`

const EMAIL = 'nina@example.com'

const LEFT_AT = '2027-01-01T14:06:30.000Z'

describe('the removal of a subscriber', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let id: string

  beforeAll(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerCustomer(app, 'staff@example.com', 'secret123')

    await setRole(app, 'ADMIN')

    jest.restoreAllMocks()
  })

  afterAll(() => app.close())

  beforeEach(async () => {
    await database.db.$client.query('delete from newsletter_subscriptions')
    await forgetJournal(app)

    const { rows } = await database.db.$client.query<{ id: string }>(
      'insert into newsletter_subscriptions (email, created_at) values ($1, $2) returning id',
      [EMAIL, LEFT_AT],
    )

    id = rows[0]?.id ?? ''
  })

  function remove(subscriptionId: string): Promise<unknown> {
    return askAs(app, cookie, DELETE, { id: subscriptionId })
  }

  test('writes who deleted it and when the address was left', async () => {
    await remove(id)

    const entries = await readEntries(app, cookie)

    expect(entries).toMatchObject([
      {
        section: 'SHOP',
        action: 'NEWSLETTER_SUBSCRIPTION_DELETED',
        subjectId: id,
        subjectName: '2027-01-01 14:06 UTC',
        changes: [],
        author: { role: 'ADMIN' },
      },
    ])
  })

  test('keeps the address in no field of the entry', async () => {
    await remove(id)

    const { rows } = await database.db.$client.query(
      'select * from journal_entries',
    )

    expect(rows).toHaveLength(1)
    expect(JSON.stringify(rows)).not.toContain('nina')
  })

  test('writes nothing when there was nothing to delete', async () => {
    await remove(UNKNOWN_ID)

    expect(await readEntries(app, cookie)).toEqual([])
  })

  test('keeps the address when the entry cannot be written', async () => {
    await database.db.$client.query(
      'alter table journal_entries add constraint refused check (false) not valid',
    )

    const answer = await remove(id)

    await database.db.$client.query(
      'alter table journal_entries drop constraint refused',
    )

    expect(answer).toMatchObject({ data: null })

    const left = await database.db.$client.query(
      'select email from newsletter_subscriptions',
    )

    expect(left.rows).toEqual([{ email: EMAIL }])
  })

  test('takes the deleted address again', async () => {
    await remove(id)
    await sendQuery(app, SUBSCRIBE, { input: { email: EMAIL } })

    const { rows } = await database.db.$client.query(
      'select email from newsletter_subscriptions',
    )

    expect(rows).toEqual([{ email: EMAIL }])
  })
})
