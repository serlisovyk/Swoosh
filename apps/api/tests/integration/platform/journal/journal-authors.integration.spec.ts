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
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { JOURNAL_AUTHORS } from '@tests/support/utils/journal.constants'
import { registerStaff } from '@tests/support/utils/journal.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function authors(...names: string[]): object {
  return {
    data: {
      journalAuthors: names.map((name) => ({
        id: expect.any(String),
        name,
        role: 'ADMIN',
      })),
    },
  }
}

describe('authors of the journal', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let manager: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from journal_entries')
    await query("delete from users where email <> 'admin@example.com'")

    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function write(
    section: string,
    name: string | null,
    id = name,
  ): Promise<void> {
    return query(
      `insert into journal_entries
         (section, action, subject_id, subject_name, changes,
          author_id, author_name, author_role)
       values ($1, 'ORDER_NOTE_CHANGED', gen_random_uuid(), '10001', '[]',
         md5($2)::uuid, $3, case when $3::text is null then null
         else 'ADMIN'::user_role end)`,
      [section, id, name],
    )
  }

  function ask(cookie = admin): Promise<unknown> {
    return askAs(app, cookie, JOURNAL_AUTHORS)
  }

  test('gives each person once, by name, under the latest name', async () => {
    await write('ORDERS', 'Old Name', 'jane')
    await write('ORDERS', 'Sam', 'sam')
    await write('PRODUCTS', 'Jane', 'jane')
    await write('ORDERS', null, 'shop')

    expect(await ask()).toEqual(authors('Jane', 'Sam'))
  })

  test('gives a manager the people of orders only', async () => {
    await write('ORDERS', 'Sam')
    await write('PRODUCTS', 'Jane')

    expect(await ask(manager)).toEqual(authors('Sam'))
  })

  test('keeps a person who has no account left', async () => {
    await write('ORDERS', 'Sam')

    expect(await ask()).toEqual(authors('Sam'))
  })

  test('refuses a guest', async () => {
    expect(await ask('')).toMatchObject(refusal('UNAUTHORIZED'))
  })
})
