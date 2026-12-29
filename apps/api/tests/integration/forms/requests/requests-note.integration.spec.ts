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
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { REQUEST_KINDS } from '@tests/support/utils/requests.constants'
import {
  changeRequestNote,
  insertRequest,
  removeRequests,
} from '@tests/support/utils/requests.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe.each(REQUEST_KINDS)('note on one of $title', (kind) => {
  let app: INestApplication
  let manager: string
  let buyer: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    acceptCaptcha()

    manager = await registerStaff(app, 'm@example.com', 'MANAGER')
    buyer = await registerStaff(app, 'jane@example.com', 'USER')
  })

  beforeEach(async () => {
    acceptEveryCall()

    await removeRequests(app)
    await forgetJournal(app)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function insert(): Promise<string> {
    return insertRequest(app, kind, { name: 'first' })
  }

  function change(id: string, input: object, cookie = manager) {
    return changeRequestNote(app, cookie, kind, id, input)
  }

  function saved(note: string | null, noteVersion: number): object {
    return { data: { [kind.changeNote]: { note, noteVersion } } }
  }

  test('is saved, kept when left out and removed by null', async () => {
    const id = await insert()

    expect(await change(id, { note: ' Call back ', version: 1 })).toEqual(
      saved('Call back', 2),
    )
    expect(await change(id, { version: 2 })).toEqual(saved('Call back', 3))
    expect(await change(id, { note: null, version: 3 })).toEqual(saved(null, 4))
  })

  test('does not replace a note saved since it was read', async () => {
    const id = await insert()

    await change(id, { note: 'First', version: 1 })

    expect(await change(id, { note: 'Second', version: 1 })).toMatchObject(
      refusal('VALIDATION_FAILED', { version: 'CHANGED' }),
    )
    expect(await change(id, { version: 2 })).toEqual(saved('First', 3))
  })

  test.each([
    ['an empty', ' ', 'REQUIRED'],
    ['a too long', 'a'.repeat(1001), 'TOO_LONG'],
  ])('refuses %s text', async (_, note, code) => {
    const id = await insert()

    expect(await change(id, { note, version: 1 })).toMatchObject(
      refusal('VALIDATION_FAILED', { note: code }),
    )
  })

  test('is not found by an unknown id', async () => {
    expect(await change(UNKNOWN_ID, { version: 1 })).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('is closed to a guest and a buyer', async () => {
    const id = await insert()
    const input = { note: 'Call back', version: 1 }

    expect(await change(id, input, '')).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await change(id, input, buyer)).toMatchObject(refusal('FORBIDDEN'))
  })

  test('is recorded as a fact, without its text', async () => {
    const id = await insert()

    await change(id, { note: 'Call back', version: 1 })

    expect(await readEntries(app, manager)).toEqual([
      expect.objectContaining({
        action: kind.noteAction,
        subjectId: id,
        changes: [{ field: 'NOTE', detail: null, before: null, after: null }],
      }),
    ])
  })

  test('is not recorded when the text is the same', async () => {
    const id = await insert()

    await change(id, { note: 'Call back', version: 1 })
    await forgetJournal(app)
    await change(id, { note: 'Call back', version: 2 })
    await change(id, { version: 3 })

    expect(await readEntries(app, manager)).toEqual([])
  })

  test('is not saved when the journal can not be written', async () => {
    const id = await insert()

    jest
      .spyOn(app.get(JournalService), 'add')
      .mockRejectedValue(new Error('the journal was not written'))

    expect(await change(id, { note: 'Call back', version: 1 })).toMatchObject(
      refusal('INTERNAL'),
    )

    jest.restoreAllMocks()
    acceptEveryCall()

    expect(await change(id, { version: 1 })).toEqual(saved(null, 2))
  })
})
