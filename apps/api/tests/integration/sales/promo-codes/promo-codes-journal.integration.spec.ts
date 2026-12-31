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
import { askAs } from '@tests/support/utils/account.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'
import {
  CREATE_PROMO_CODE,
  SET_PROMO_CODE_ACTIVE,
  UPDATE_PROMO_CODE,
} from '@tests/support/utils/promo-codes.constants'

const SPRING = { code: 'SPRING', percent: 10, isActive: true }

function change(field: string, before: string | null, after: string | null) {
  return { field, detail: null, before, after }
}

describe('journal of promo codes', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let manager: string
  let id: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await registerAdmin(app)
    manager = await registerStaff(app, 'm@example.com', 'MANAGER')

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    await database.db.$client.query('delete from promo_codes')
    await ask(CREATE_PROMO_CODE, { input: SPRING })

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from promo_codes',
    )

    id = rows[0]?.id ?? ''
    await forgetJournal(app)
  })

  afterAll(() => app.close())

  function ask(query: string, variables: object): Promise<unknown> {
    return askAs(app, admin, query, variables)
  }

  function entry(
    action: string,
    subjectName: string,
    changes: object[],
  ): object {
    return {
      id: expect.any(String),
      createdAt: expect.any(String),
      section: 'PROMO_CODES',
      action,
      subjectId: id,
      subjectName,
      author: {
        id: expect.any(String),
        name: 'admin@example.com',
        role: 'ADMIN',
      },
      changes,
    }
  }

  test.each([
    ['a percent', { percent: 15 }, change('PERCENT', null, '15')],
    ['an amount', { amount: 500 }, change('AMOUNT', null, '500')],
  ])('records a new code of %s', async (_, discount, written) => {
    const input = { code: 'summer', isActive: true, ...discount }

    await ask(CREATE_PROMO_CODE, { input })

    expect(await readEntries(app, admin)).toEqual([
      {
        ...entry('PROMO_CODE_CREATED', 'SUMMER', [written]),
        subjectId: expect.any(String),
      },
    ])
  })

  test('records every value of a code that became different', async () => {
    const input = {
      code: 'summer',
      amount: 500,
      minimumSum: 10_000,
      expiresAt: '2030-01-01T12:30:15.000Z',
      maxUses: 100,
      isActive: false,
    }

    await ask(UPDATE_PROMO_CODE, { id, input })

    expect(await readEntries(app, admin)).toEqual([
      entry('PROMO_CODE_CHANGED', 'SUMMER', [
        change('CODE', 'SPRING', 'SUMMER'),
        change('PERCENT', '10', null),
        change('AMOUNT', null, '500'),
        change('MINIMUM_SUM', null, '10000'),
        change('EXPIRES_AT', null, '2030-01-01T12:30:15.000Z'),
        change('MAX_USES', null, '100'),
        change('IS_ACTIVE', 'true', 'false'),
      ]),
    ])
  })

  test('records a code that was switched off', async () => {
    await ask(SET_PROMO_CODE_ACTIVE, { id, isActive: false })

    expect(await readEntries(app, admin)).toEqual([
      entry('PROMO_CODE_CHANGED', 'SPRING', [
        change('IS_ACTIVE', 'true', 'false'),
      ]),
    ])
  })

  test('records nothing without a difference', async () => {
    await ask(UPDATE_PROMO_CODE, { id, input: SPRING })
    await ask(SET_PROMO_CODE_ACTIVE, { id, isActive: true })

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('does not show a manager the promo codes', async () => {
    await ask(UPDATE_PROMO_CODE, { id, input: { ...SPRING, percent: 20 } })

    expect(await readEntries(app, manager)).toEqual([])
  })

  test.each([
    ['created', CREATE_PROMO_CODE, { input: { ...SPRING, code: 'SUMMER' } }],
    ['changed', UPDATE_PROMO_CODE, { input: { ...SPRING, percent: 20 } }],
    ['switched', SET_PROMO_CODE_ACTIVE, { isActive: false }],
  ])(
    'keeps a code that can not be %s in the journal',
    async (_, mutation, variables) => {
      await database.db.$client.query(
        'alter table journal_entries add constraint no_entries check (false) not valid',
      )

      const answer = await ask(mutation, { id, ...variables })

      await database.db.$client.query(
        'alter table journal_entries drop constraint no_entries',
      )

      const { rows } = await database.db.$client.query(
        'select code, percent, is_active from promo_codes',
      )

      expect(answer).toMatchObject({ errors: expect.any(Array) })
      expect(rows).toEqual([{ code: 'SPRING', percent: 10, is_active: true }])
    },
  )
})
