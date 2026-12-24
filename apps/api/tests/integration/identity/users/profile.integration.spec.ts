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

const UPDATE_PROFILE = `mutation ($input: ProfileInput!) {
  updateProfile(input: $input) { email name phone }
}`

function fieldErrors(fields: object): object {
  return {
    data: null,
    errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
  }
}

function profile(name: string | null, phone: string | null): object {
  return { email: 'buyer@example.com', name, phone }
}

describe('profile of a customer', () => {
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

  function updateProfile(input: object, as = cookie): Promise<unknown> {
    return askAs(app, as, UPDATE_PROFILE, { input })
  }

  test('changes the name and the phone', async () => {
    const body = await updateProfile({ name: ' Ann ', phone: '12025550123' })

    expect(body).toEqual({
      data: { updateProfile: profile('Ann', '12025550123') },
    })
    expect(await askAs(app, cookie, '{ me { name } }')).toEqual({
      data: { me: { name: 'Ann' } },
    })
  })

  test('keeps a field that is not sent and clears a null one', async () => {
    await updateProfile({ name: 'Ann', phone: '12025550123' })

    expect(await updateProfile({ phone: null })).toEqual({
      data: { updateProfile: profile('Ann', null) },
    })
    expect(await updateProfile({})).toEqual({
      data: { updateProfile: profile('Ann', null) },
    })
  })

  test('changes no one else', async () => {
    const other = await registerCustomer(app, 'other@example.com', PASSWORD)

    await updateProfile({ name: 'Ann' }, other)

    expect(await askAs(app, cookie, '{ me { name } }')).toEqual({
      data: { me: { name: null } },
    })
  })

  test.each([
    [{ name: '  ' }, { name: 'REQUIRED' }],
    [{ name: 'evil.com' }, { name: 'INVALID' }],
    [{ name: 'Ann\u0000' }, { name: 'INVALID' }],
    [{ phone: '+12025550123' }, { phone: 'INVALID' }],
  ])('refuses %j', async (input, fields) => {
    expect(await updateProfile(input)).toMatchObject(fieldErrors(fields))
  })

  test('refuses a guest', async () => {
    expect(await updateProfile({ name: 'Ann' }, '')).toMatchObject({
      errors: [{ extensions: { code: 'UNAUTHORIZED' } }],
    })
  })
})
