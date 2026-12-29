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
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { queryRows } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { registerStaff } from '@tests/support/utils/journal.utils'
import {
  failAfterNotification,
  findEvents,
  forgetNotifications,
} from '@tests/support/utils/notifications.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const SENDER = {
  name: 'Jane',
  email: 'jane@example.com',
  message: 'When will size 42 be back?',
}

const SENDINGS = [
  {
    title: 'custom orders',
    table: 'individual_orders',
    remove: 'deleteIndividualOrder',
    event: 'INDIVIDUAL_ORDER_SENT',
    send: `mutation ($input: IndividualOrderInput!) {
      createIndividualOrder(input: $input)
    }`,
    input: { ...SENDER, phone: '12025550123' },
  },
  {
    title: 'messages',
    table: 'contact_requests',
    remove: 'deleteContactRequest',
    event: 'CONTACT_REQUEST_SENT',
    send: `mutation ($input: ContactRequestInput!) {
      createContactRequest(input: $input)
    }`,
    input: SENDER,
  },
]

describe.each(SENDINGS)(
  'the notifications about $title',
  ({ table, remove, event, send, input }) => {
    let app: INestApplication
    let database: DatabaseService
    let manager: string

    beforeAll(async () => {
      app = await createAppOnEmptyDatabase()
      database = app.get(DatabaseService)

      acceptCaptcha()

      manager = await registerStaff(app, 'manager@example.com', 'MANAGER')

      jest.restoreAllMocks()
    })

    beforeEach(async () => {
      acceptEveryCall()

      await database.db.$client.query(`delete from ${table}`)
      await forgetNotifications(app)
    })

    afterEach(() => void jest.restoreAllMocks())

    afterAll(() => app.close())

    function findIds(): Promise<{ id: string }[]> {
      return queryRows(
        database,
        `select id from ${table} order by created_at, id`,
      )
    }

    function toEvent({ id }: { id: string }): object {
      return { event, subjectId: id, subjectName: null }
    }

    test('tells of each one that is sent', async () => {
      await sendQuery(app, send, { input })

      const requests = await findIds()

      expect(requests).toHaveLength(1)
      expect(await findEvents(app)).toEqual(requests.map(toEvent))
    })

    test('leaves nothing when it is not saved', async () => {
      failAfterNotification(app)

      expect(await sendQuery(app, send, { input })).toMatchObject(
        refusal('INTERNAL'),
      )

      expect(await findIds()).toEqual([])
      expect(await findEvents(app)).toEqual([])
    })

    test('takes the event away with a deleted one', async () => {
      await sendQuery(app, send, { input })
      const [first] = await findIds()
      await sendQuery(app, send, { input })

      const id = first?.id

      await askAs(app, manager, `mutation ($id: ID!) { ${remove}(id: $id) }`, {
        id,
      })

      const left = await findIds()

      expect(left).toHaveLength(1)
      expect(await findEvents(app)).toEqual(left.map(toEvent))
    })
  },
)
