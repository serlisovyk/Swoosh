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
import { JobsService } from '@/common/jobs'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  queryRows,
  startWhileLocked,
} from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { registerStaff } from '@tests/support/utils/journal.utils'
import {
  MARK_ALL_READ,
  MARK_READ,
  NOTIFICATIONS,
  UNREAD_COUNT,
} from '@tests/support/utils/notifications.constants'
import {
  countUnread,
  forgetNotifications,
  markAllRead,
  markRead,
  readNotifications,
} from '@tests/support/utils/notifications.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const REQUESTS = [
  { query: NOTIFICATIONS, variables: { input: {} } },
  { query: UNREAD_COUNT, variables: {} },
  { query: MARK_READ, variables: { id: 1 } },
  { query: MARK_ALL_READ, variables: { upTo: 1 } },
]

describe('the notifications of the staff', () => {
  let app: INestApplication
  let database: DatabaseService
  let manager: string
  let admin: string
  let buyer: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    acceptCaptcha()

    manager = await registerStaff(app, 'manager@example.com', 'MANAGER')
    admin = await registerStaff(app, 'admin@example.com', 'ADMIN')
    buyer = await registerCustomer(app, 'buyer@example.com', 'secret123')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await forgetNotifications(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function insertEvents(
    count: number,
    age = '0 days',
  ): Promise<number[]> {
    const rows = await queryRows<{ id: number }>(
      database,
      `insert into notifications (event, subject_id, subject_name, created_at)
       select 'ORDER_PLACED', gen_random_uuid(), number::text,
         now() - interval '${age}'
       from generate_series(1, ${count}) as number
       returning id`,
    )

    return rows.map(({ id }) => id)
  }

  test.each(REQUESTS)(
    'is closed to a guest and a buyer: $query',
    async ({ query, variables }) => {
      expect(await sendQuery(app, query, variables)).toMatchObject(
        refusal('UNAUTHORIZED'),
      )
      expect(await askAs(app, buyer, query, variables)).toMatchObject(
        refusal('FORBIDDEN'),
      )
    },
  )

  test('lists the events, the newest first, unread at first', async () => {
    const [first, second] = await insertEvents(2)

    expect(await readNotifications(app, manager)).toMatchObject([
      { id: second, event: 'ORDER_PLACED', subjectName: '2', isRead: false },
      { id: first, event: 'ORDER_PLACED', subjectName: '1', isRead: false },
    ])
  })

  test('gives a page of the events and how many there are', async () => {
    const [first] = await insertEvents(3)

    const input = { page: 2, pageSize: 2 }

    expect(await askAs(app, admin, NOTIFICATIONS, { input })).toMatchObject({
      data: { notifications: { total: 3, items: [{ id: first }] } },
    })
  })

  test('marks one event of one person only', async () => {
    const [first] = await insertEvents(2)

    expect(await markRead(app, manager, first ?? 0)).toEqual({
      data: { markNotificationRead: true },
    })

    expect(await readNotifications(app, manager)).toMatchObject([
      { isRead: false },
      { id: first, isRead: true },
    ])
    expect(await countUnread(app, manager)).toBe(1)
    expect(await countUnread(app, admin)).toBe(2)
  })

  test('takes a repeated mark and the mark of an unknown event', async () => {
    const [first] = await insertEvents(1)
    await markRead(app, manager, first ?? 0)

    for (const id of [first ?? 0, (first ?? 0) + 1000]) {
      expect(await markRead(app, manager, id)).toEqual({
        data: { markNotificationRead: true },
      })
    }

    expect(await countUnread(app, manager)).toBe(0)
  })

  test('marks everything up to an event and leaves what came after', async () => {
    const [first, second] = await insertEvents(3)
    await markRead(app, manager, first ?? 0)

    expect(await markAllRead(app, manager, second ?? 0)).toEqual({
      data: { markAllNotificationsRead: true },
    })

    await markAllRead(app, manager, second ?? 0)

    expect(await readNotifications(app, manager)).toMatchObject([
      { isRead: false },
      { isRead: true },
      { isRead: true },
    ])
    expect(await countUnread(app, admin)).toBe(3)
  })

  test('counts the unread events up to a hundred', async () => {
    const ids = await insertEvents(120)

    expect(await countUnread(app, manager)).toBe(100)

    await markAllRead(app, manager, ids[89] ?? 0)

    expect(await countUnread(app, manager)).toBe(30)
  })

  test('marks an event that is being removed without an error', async () => {
    const [first] = await insertEvents(1)

    const [marked] = await startWhileLocked(
      database,
      'delete from notifications',
      () => markRead(app, manager, first ?? 0),
    )

    expect(marked).toEqual({
      status: 'fulfilled',
      value: { data: { markNotificationRead: true } },
    })
  })

  test('forgets the marks of a removed account', async () => {
    acceptCaptcha()

    const [first] = await insertEvents(1)
    const leaving = await registerStaff(app, 'leaving@example.com', 'MANAGER')
    await markRead(app, leaving, first ?? 0)

    await database.db.$client.query(
      "delete from users where email = 'leaving@example.com'",
    )

    expect(
      await queryRows(database, 'select from notification_reads'),
    ).toHaveLength(0)
  })

  test('removes the events older than 30 days every night', async () => {
    const [old] = await insertEvents(1, '31 days')
    const [recent] = await insertEvents(1, '29 days')
    await markRead(app, manager, old ?? 0)

    await app.get(JobsService).add('remove-old-notifications', {})
    await waitForAllJobs(database, 'remove-old-notifications')

    expect(await readNotifications(app, manager)).toMatchObject([
      { id: recent },
    ])
    expect(
      await queryRows(
        database,
        "select cron from pgboss.schedule where name = 'remove-old-notifications'",
      ),
    ).toEqual([{ cron: '0 3 * * *' }])
  })
})
