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
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { registerAdmin, setRole } from '@tests/support/utils/products.utils'
import {
  CREATE_PROMO_CODE,
  GUEST_PROMO_CODES,
  SET_PROMO_CODE_ACTIVE,
  UPDATE_PROMO_CODE,
} from '@tests/support/utils/promo-codes.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const LIST = `query ($input: PromoCodesInput!) {
  promoCodes(input: $input) { total items { code } }
}`

const SPRING = { code: 'SPRING', percent: 10, isActive: true }

const LIMITS = {
  expiresAt: '2030-01-01T00:00:00.000Z',
  minimumSum: 5000,
  maxUses: 100,
}

describe('the promo codes of the administrator', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    admin = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  beforeEach(async () => {
    acceptEveryCall()

    await database.db.$client.query('delete from promo_codes')
    await setRole(app, 'ADMIN')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function create(input: object): Promise<unknown> {
    return askAs(app, admin, CREATE_PROMO_CODE, { input })
  }

  async function findId(code: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from promo_codes where code = $1',
      [code],
    )

    return rows[0]?.id ?? ''
  }

  function update(id: string, input: object): Promise<unknown> {
    return askAs(app, admin, UPDATE_PROMO_CODE, { id, input })
  }

  function list(input: object = {}): Promise<unknown> {
    return askAs(app, admin, LIST, { input })
  }

  test('creates a code without outer spaces and in capitals', async () => {
    const body = await create({ ...SPRING, code: '  spring ', ...LIMITS })

    expect(body).toEqual({
      data: {
        createPromoCode: {
          ...SPRING,
          ...LIMITS,
          id: await findId('SPRING'),
          amount: null,
          uses: 0,
        },
      },
    })
  })

  test('creates a code of cents without limits', async () => {
    const body = await create({ code: 'FIVE', amount: 500, isActive: false })

    expect(body).toMatchObject({
      data: {
        createPromoCode: {
          percent: null,
          amount: 500,
          expiresAt: null,
          minimumSum: null,
          maxUses: null,
          isActive: false,
        },
      },
    })
  })

  test('refuses a code that exists in another case', async () => {
    await create(SPRING)

    const body = await create({ ...SPRING, code: ' Spring' })

    expect(body).toMatchObject(refusal('VALIDATION_FAILED', { code: 'TAKEN' }))
  })

  test.each([
    ['both discounts', { amount: 500 }],
    ['no discount', { percent: null }],
  ])('refuses %s', async (_, changes) => {
    const body = await create({ ...SPRING, ...changes })

    expect(body).toMatchObject(
      refusal('VALIDATION_FAILED', { percent: 'INVALID', amount: 'INVALID' }),
    )
  })

  test.each([
    [{ code: '   ' }, { code: 'REQUIRED' }],
    [{ code: 'A'.repeat(31) }, { code: 'TOO_LONG' }],
    [{ percent: 0 }, { percent: 'INVALID' }],
    [{ percent: 101 }, { percent: 'INVALID' }],
    [{ percent: null, amount: 0 }, { amount: 'INVALID' }],
    [{ percent: null, amount: 100_000_001 }, { amount: 'INVALID' }],
    [{ minimumSum: 0 }, { minimumSum: 'INVALID' }],
    [{ maxUses: 0 }, { maxUses: 'INVALID' }],
    [{ maxUses: 1_000_001 }, { maxUses: 'INVALID' }],
    [{ expiresAt: '+275760-01-01T00:00:00Z' }, { expiresAt: 'INVALID' }],
    [{ expiresAt: '1999-01-01T00:00:00Z' }, { expiresAt: 'INVALID' }],
  ])('refuses %j', async (changes, fields) => {
    const body = await create({ ...SPRING, ...changes })

    expect(body).toMatchObject(refusal('VALIDATION_FAILED', fields))
  })

  test('replaces a code and keeps how often it was used', async () => {
    await create({ ...SPRING, ...LIMITS })
    await database.db.$client.query('update promo_codes set uses = 3')

    const id = await findId('SPRING')

    const body = await update(id, {
      code: 'summer',
      amount: 500,
      isActive: false,
    })

    expect(body).toEqual({
      data: {
        updatePromoCode: {
          id,
          code: 'SUMMER',
          percent: null,
          amount: 500,
          expiresAt: null,
          minimumSum: null,
          maxUses: null,
          uses: 3,
          isActive: false,
        },
      },
    })
  })

  test('refuses an update to a code that exists', async () => {
    await create(SPRING)
    await create({ ...SPRING, code: 'SUMMER' })

    const body = await update(await findId('SUMMER'), SPRING)

    expect(body).toMatchObject(refusal('VALIDATION_FAILED', { code: 'TAKEN' }))
  })

  test('does not update a code that does not exist', async () => {
    const body = await update(UNKNOWN_ID, SPRING)

    expect(body).toMatchObject(refusal('NOT_FOUND'))
  })

  function setActive(id: string, isActive: boolean): Promise<unknown> {
    return askAs(app, admin, SET_PROMO_CODE_ACTIVE, { id, isActive })
  }

  test('switches a code off and keeps its limits and uses', async () => {
    await create({ ...SPRING, ...LIMITS })
    await database.db.$client.query('update promo_codes set uses = 3')

    const id = await findId('SPRING')

    const body = await setActive(id, false)

    expect(body).toEqual({
      data: {
        setPromoCodeActive: {
          ...SPRING,
          ...LIMITS,
          id,
          amount: null,
          uses: 3,
          isActive: false,
        },
      },
    })
  })

  test('does not switch a code that does not exist', async () => {
    const body = await setActive(UNKNOWN_ID, false)

    expect(body).toMatchObject(refusal('NOT_FOUND'))
  })

  test('lists the codes by pages, the newest first', async () => {
    await create(SPRING)
    await create({ ...SPRING, code: 'SUMMER' })
    await create({ ...SPRING, code: 'AUTUMN' })

    const body = await list({ page: 2, pageSize: 2 })

    expect(body).toEqual({
      data: { promoCodes: { total: 3, items: [{ code: 'SPRING' }] } },
    })
  })

  test('lists the codes to a guest without the codes themselves', async () => {
    await create({ ...SPRING, ...LIMITS })
    await create({ code: 'SUMMER', amount: 500, isActive: false })

    const body = await askAs(app, '', GUEST_PROMO_CODES, {
      input: { pageSize: 1 },
    })

    expect(body).toEqual({
      data: {
        guestPromoCodes: {
          total: 2,
          items: [
            {
              id: await findId('SUMMER'),
              percent: null,
              amount: 500,
              expiresAt: null,
              minimumSum: null,
              maxUses: null,
              uses: 0,
              isActive: false,
            },
          ],
        },
      },
    })
  })

  test('has no code to give a guest', async () => {
    const body = await askAs(
      app,
      '',
      'query { guestPromoCodes(input: {}) { items { code } } }',
    )

    expect(body).toMatchObject({ errors: expect.any(Array) })
    expect(body).not.toHaveProperty('data.guestPromoCodes')
  })

  test.each(['USER', 'MANAGER'])('is closed to the role %s', async (role) => {
    await setRole(app, role)

    const bodies = [
      await create(SPRING),
      await update(UNKNOWN_ID, SPRING),
      await setActive(UNKNOWN_ID, false),
      await list(),
    ]

    for (const body of bodies) {
      expect(body).toMatchObject(refusal('FORBIDDEN'))
    }
  })

  test('is closed to a guest', async () => {
    const bodies = [
      await askAs(app, '', CREATE_PROMO_CODE, { input: SPRING }),
      await askAs(app, '', UPDATE_PROMO_CODE, {
        id: UNKNOWN_ID,
        input: SPRING,
      }),
      await askAs(app, '', SET_PROMO_CODE_ACTIVE, {
        id: UNKNOWN_ID,
        isActive: false,
      }),
      await askAs(app, '', LIST, { input: {} }),
    ]

    for (const body of bodies) {
      expect(body).toMatchObject(refusal('UNAUTHORIZED'))
    }
  })
})
