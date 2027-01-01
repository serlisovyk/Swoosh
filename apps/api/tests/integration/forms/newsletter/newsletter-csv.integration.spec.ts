import { Logger, type INestApplication } from '@nestjs/common'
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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { readCsvLines } from '@tests/support/utils/csv.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const CSV = `query ($separator: CsvSeparator!) {
  newsletterSubscriptionsCsv(separator: $separator)
}`

const HEADINGS = 'Email,Subscribed'

const INSERT_MANY = `
  insert into newsletter_subscriptions (email)
  select 'reader' || number || '@example.com' from generate_series(1, $1::int) number
`

describe('the subscribers as CSV', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    acceptCaptcha()

    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    cookie = await registerCustomer(app, 'staff@example.com', 'secret123')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await query('delete from newsletter_subscriptions')
    await changeRole('ADMIN')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function changeRole(role: string): Promise<void> {
    return query('update users set role = $1', [role])
  }

  function subscribe(email: string, createdAt: string): Promise<void> {
    return query(
      'insert into newsletter_subscriptions (email, created_at) values ($1, $2)',
      [email, createdAt],
    )
  }

  function ask(separator = 'COMMA', as = cookie): Promise<unknown> {
    return askAs(app, as, CSV, { separator })
  }

  async function readLines(separator = 'COMMA'): Promise<string[]> {
    return readCsvLines(await ask(separator))
  }

  test('has every subscriber, the newest first', async () => {
    await subscribe('first@example.com', '2026-12-30T09:00:00Z')
    await subscribe('nina@example.com', '2026-12-31T18:04:59Z')

    expect(await readLines()).toEqual([
      HEADINGS,
      'nina@example.com,2026-12-31 18:04',
      'first@example.com,2026-12-30 09:00',
    ])
  })

  test('parts the cells with a semicolon when asked', async () => {
    await subscribe('nina@example.com', '2026-12-31T18:04:00Z')

    expect(await readLines('SEMICOLON')).toEqual([
      'Email;Subscribed',
      'nina@example.com;2026-12-31 18:04',
    ])
  })

  test('gives only the headings when there is no one', async () => {
    expect(await readLines()).toEqual([HEADINGS])
  })

  test.each(['=1+1', '+nina', '-nina'])(
    'keeps the address that starts as a formula, %s, as text',
    async (name) => {
      await subscribe(`${name}@example.com`, '2026-12-31T18:04:00Z')

      const [, row] = await readLines()

      expect(row).toBe(`'${name}@example.com,2026-12-31 18:04`)
    },
  )

  test('gives a file of 100000 subscribers', async () => {
    await query(INSERT_MANY, [100_000])

    expect(await readLines()).toHaveLength(100_001)
  })

  test('gives no file of more than 100000 subscribers', async () => {
    await query(INSERT_MANY, [100_001])

    expect(await ask()).toMatchObject(
      refusal('VALIDATION_FAILED', { input: 'TOO_LONG' }),
    )
  })

  test('tells the log who took how many, never the addresses', async () => {
    const log = jest.spyOn(Logger.prototype, 'log')
    await subscribe('nina@example.com', '2026-12-31T18:04:00Z')

    await readLines()

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from users',
    )

    expect(log).toHaveBeenCalledWith('Subscribers were downloaded', {
      userId: rows[0]?.id,
      count: 1,
    })
    expect(JSON.stringify(log.mock.calls)).not.toContain('nina')
  })

  test('allows 5 files a minute', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 5; call += 1) {
      expect(await readLines()).toEqual([HEADINGS])
    }

    expect(await ask()).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })

  test.each([
    ['a buyer', 'USER'],
    ['a manager', 'MANAGER'],
  ])('refuses %s', async (_, role) => {
    await changeRole(role)

    expect(await ask()).toMatchObject(refusal('FORBIDDEN'))
  })

  test('refuses a guest', async () => {
    expect(await ask('COMMA', '')).toMatchObject(refusal('UNAUTHORIZED'))
  })
})
