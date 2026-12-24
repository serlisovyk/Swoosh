import type { INestApplication } from '@nestjs/common'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const PASSWORD = 'secret123'

const ADDRESS = {
  company: 'Swoosh',
  region: 'Illinois',
  city: 'Springfield',
  street: 'Main Street',
  house: '1/2',
  postalCode: '62701',
}

const FIELDS = 'company region city street house postalCode'

const MY_ADDRESS = `{ myAddress { ${FIELDS} } }`

const UPDATE_ADDRESS = `mutation ($input: AddressInput!) {
  updateAddress(input: $input) { ${FIELDS} }
}`

const UNAUTHORIZED = { errors: [{ extensions: { code: 'UNAUTHORIZED' } }] }

describe('address of a customer', () => {
  let app: INestApplication
  let cookie: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()

    await resetDatabase(app.get(DatabaseService))

    cookie = await registerCustomer(app, 'buyer@example.com', PASSWORD)
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  function updateAddress(input: object, as = cookie): Promise<unknown> {
    return askAs(app, as, UPDATE_ADDRESS, { input })
  }

  function myAddress(as = cookie): Promise<unknown> {
    return askAs(app, as, MY_ADDRESS)
  }

  test('gives no address before one is saved', async () => {
    expect(await myAddress()).toEqual({ data: { myAddress: null } })
  })

  test('saves an address without its outer spaces', async () => {
    const body = await updateAddress({ ...ADDRESS, city: '  Springfield ' })

    expect(body).toEqual({ data: { updateAddress: ADDRESS } })
    expect(await myAddress()).toEqual({ data: { myAddress: ADDRESS } })
  })

  test('keeps a field that is not sent and clears a null one', async () => {
    await updateAddress(ADDRESS)

    expect(await updateAddress({ company: null, house: '7' })).toEqual({
      data: { updateAddress: { ...ADDRESS, company: null, house: '7' } },
    })
    expect(await updateAddress({})).toEqual({
      data: { updateAddress: { ...ADDRESS, company: null, house: '7' } },
    })
  })

  test('gives each customer only their own address', async () => {
    const other = await registerCustomer(app, 'other@example.com', PASSWORD)

    await updateAddress(ADDRESS)
    await updateAddress({ city: 'Riverside' }, other)

    expect(await myAddress()).toEqual({ data: { myAddress: ADDRESS } })
    expect(await myAddress(other)).toMatchObject({
      data: { myAddress: { city: 'Riverside', street: null } },
    })
  })

  test.each([
    [{ city: '' }, { city: 'REQUIRED' }],
    [{ street: 'a'.repeat(101) }, { street: 'TOO_LONG' }],
    [{ postalCode: '01\u0000' }, { postalCode: 'INVALID' }],
  ])('refuses %j', async (input, fields) => {
    expect(await updateAddress(input)).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
  })

  test('refuses a guest', async () => {
    expect(await myAddress('')).toMatchObject(UNAUTHORIZED)
    expect(await updateAddress(ADDRESS, '')).toMatchObject(UNAUTHORIZED)
  })
})
