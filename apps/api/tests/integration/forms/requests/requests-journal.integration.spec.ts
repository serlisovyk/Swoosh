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
import { JournalService } from '@/modules/platform/journal'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  askJournal,
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { REQUEST_KINDS } from '@tests/support/utils/requests.constants'
import {
  changeRequestStatus,
  insertRequest,
  listRequests,
  removeRequests,
} from '@tests/support/utils/requests.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function entry(id: string, action: string, changes: object[]): object {
  return {
    id: expect.any(String),
    createdAt: expect.any(String),
    section: 'REQUESTS',
    action,
    subjectId: id,
    subjectName: '2026-12-27 14:05 UTC',
    author: {
      id: expect.any(String),
      name: 'm@example.com',
      role: 'MANAGER',
    },
    changes,
  }
}

describe.each(REQUEST_KINDS)('journal of $title', (kind) => {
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
    await forgetJournal(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function insert(): Promise<string> {
    const createdAt = '2026-12-27T14:05:59.000Z'

    return insertRequest(app, kind, { name: 'first', createdAt })
  }

  function change(id: string, status: string): Promise<unknown> {
    return changeRequestStatus(app, manager, kind, id, status)
  }

  test('records a change of the status, which a manager reads', async () => {
    const id = await insert()

    await change(id, 'CONTACTED')

    const changes = [
      { field: 'STATUS', detail: null, before: 'NEW', after: 'CONTACTED' },
    ]

    expect(await askJournal(app, manager, { section: 'REQUESTS' })).toEqual({
      data: {
        journal: {
          total: 1,
          items: [entry(id, kind.statusAction, changes)],
        },
      },
    })
  })

  test('records nothing when the status is the same', async () => {
    const id = await insert()

    await change(id, 'NEW')

    expect(await readEntries(app, manager)).toEqual([])
  })

  test('keeps the status when the journal can not be written', async () => {
    const id = await insert()

    jest
      .spyOn(app.get(JournalService), 'add')
      .mockRejectedValue(new Error('the journal was not written'))

    expect(await change(id, 'SPAM')).toMatchObject(refusal('INTERNAL'))
    expect(await listRequests(app, manager, kind)).toMatchObject({
      data: { [kind.list]: { items: [{ status: 'NEW' }] } },
    })
  })
})
