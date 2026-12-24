import { Module, type INestApplication } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { Query, Resolver } from '@nestjs/graphql'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { AppModule } from '@/app.module'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { DatabaseService } from '@/common/database'
import { Roles, User, USER_ROLE } from '@/modules/identity/users'
import { postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const REGISTER = `mutation {
  register(input: { email: "buyer@example.com", password: "secret123" }) {
    email
  }
}`

function refusal(code: string): object {
  return { data: null, errors: [{ extensions: { code } }] }
}

@Resolver()
class RestrictedResolver {
  @Query(() => String)
  unmarked(@CurrentUser() user: User): string {
    return user.email
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => String)
  dailyWork(): string {
    return 'daily work'
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => String)
  settings(): string {
    return 'settings'
  }

  @Public()
  @Roles(USER_ROLE.ADMIN)
  @Query(() => String)
  contradiction(): string {
    return 'contradiction'
  }

  @Public()
  @OptionalUser()
  @Query(() => String)
  visitor(@CurrentUser() user: User | undefined): string {
    return user?.email ?? 'guest'
  }

  @Public()
  @Query(() => String)
  anyone(@CurrentUser() user: User | undefined): string {
    return user?.email ?? 'guest'
  }

  @OptionalUser()
  @Query(() => String)
  closedVisitor(): string {
    return 'closed'
  }

  @Public()
  @OptionalUser()
  @Roles(USER_ROLE.ADMIN)
  @Query(() => String)
  adminVisitor(): string {
    return 'admin'
  }
}

@Module({ imports: [AppModule], providers: [RestrictedResolver] })
class RestrictedModule {}

describe('access to operations', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeEach(async () => {
    acceptCaptcha()

    app = await NestFactory.create(RestrictedModule, { logger: false })

    await app.listen(0, '127.0.0.1')

    database = app.get(DatabaseService)

    await resetDatabase(database)
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  async function ask(query: string, cookie = ''): Promise<unknown> {
    const headers = { 'cf-turnstile-token': 'a-token', cookie }

    const response = await postQuery(app, query, undefined, headers)

    return response.json()
  }

  async function signIn(): Promise<string> {
    const headers = { 'cf-turnstile-token': 'a-token' }

    const response = await postQuery(app, REGISTER, undefined, headers)

    const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';')

    return cookie
  }

  async function changeRole(role: string): Promise<void> {
    await database.db.$client.query('update users set role = $1', [role])
  }

  test.each([
    '{ unmarked }',
    '{ me { email } }',
    '{ dailyWork }',
    '{ settings }',
    '{ contradiction }',
    '{ closedVisitor }',
    '{ adminVisitor }',
  ])('refuses a guest %s', async (query) => {
    expect(await ask(query)).toMatchObject(refusal('UNAUTHORIZED'))
  })

  test.each([
    'swoosh_session=',
    'swoosh_session=forged',
    'other=swoosh_session',
  ])('refuses the cookie "%s"', async (cookie) => {
    await signIn()

    expect(await ask('{ unmarked }', cookie)).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
  })

  test('gives a signed-in user their own account', async () => {
    const cookie = await signIn()

    const body = await ask('{ unmarked me { email role } }', `a=1; ${cookie}`)

    expect(body).toEqual({
      data: {
        unmarked: 'buyer@example.com',
        me: { email: 'buyer@example.com', role: 'USER' },
      },
    })
  })

  test('leaves the open operations to a guest', async () => {
    expect(await ask('{ system { version } }')).toEqual({
      data: { system: { version: 'v1' } },
    })
  })

  test.each([
    ['without a cookie', ''],
    ['with an empty one', 'swoosh_session='],
    ['with a forged one', 'swoosh_session=forged'],
  ])('takes a visitor %s for a guest', async (_, cookie) => {
    await signIn()

    expect(await ask('{ visitor }', cookie)).toEqual({
      data: { visitor: 'guest' },
    })
  })

  test('takes a visitor with an expired session for a guest', async () => {
    const cookie = await signIn()

    await database.db.$client.query(
      "update sessions set expires_at = now() - interval '1 second'",
    )

    expect(await ask('{ visitor }', cookie)).toEqual({
      data: { visitor: 'guest' },
    })
  })

  test('gives the signed-in user to an open operation that asks', async () => {
    const cookie = await signIn()

    expect(await ask('{ visitor anyone }', cookie)).toEqual({
      data: { visitor: 'buyer@example.com', anyone: 'guest' },
    })
  })

  test('keeps a closed operation closed after an open one', async () => {
    expect(
      await ask('{ visitor closedVisitor }', 'swoosh_session=forged'),
    ).toMatchObject(refusal('UNAUTHORIZED'))
  })

  test.each([
    ['USER', '{ dailyWork }', refusal('FORBIDDEN')],
    ['USER', '{ settings }', refusal('FORBIDDEN')],
    ['MANAGER', '{ dailyWork }', { data: { dailyWork: 'daily work' } }],
    ['MANAGER', '{ settings }', refusal('FORBIDDEN')],
    ['ADMIN', '{ dailyWork }', { data: { dailyWork: 'daily work' } }],
    ['ADMIN', '{ settings }', { data: { settings: 'settings' } }],
  ])('answers the role %s on %s', async (role, query, answer) => {
    const cookie = await signIn()

    await changeRole(role)

    expect(await ask(query, cookie)).toMatchObject(answer)
  })

  test('follows a change of the role without a new sign-in', async () => {
    const cookie = await signIn()

    await changeRole('ADMIN')

    expect(await ask('{ settings }', cookie)).toEqual({
      data: { settings: 'settings' },
    })

    await changeRole('USER')

    expect(await ask('{ settings }', cookie)).toMatchObject(
      refusal('FORBIDDEN'),
    )
  })

  test('refuses an expired session', async () => {
    const cookie = await signIn()

    await database.db.$client.query(
      "update sessions set expires_at = now() - interval '1 second'",
    )

    expect(await ask('{ unmarked }', cookie)).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
  })
})
