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
import {
  askAs,
  postLogin,
  readSessionCookie,
  registerCustomer,
} from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  queryRows,
  startInTurnWhileLocked,
  startWhileLocked,
  startWhileUsersAreReadOnly,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import {
  ACCEPT,
  CANCEL_INVITATION,
  DEAD_INVITATION,
  INVITEE,
  RESEND_INVITATION,
  STAFF_PASSWORD,
} from '@tests/support/utils/staff.constants'
import {
  inviteAndReadToken,
  readInvitationId,
} from '@tests/support/utils/staff.utils'
import { insertToken } from '@tests/support/utils/tokens.utils'

const OLD_PASSWORD = 'secret123'

const ACCEPTED = { data: { acceptStaffInvitation: true } }

const BUYER_INSERT = `insert into users (email, password_hash, name, role)
  values ('jane@example.com', 'no-password', 'Jenny', 'USER')`

interface StoredAccount {
  id: string
  name: string | null
  role: string
  isConfirmed: boolean
}

describe('joining the staff by an invitation', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let token: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    cookie = await registerStaff(app, 'admin@example.com', 'ADMIN')
    token = await inviteAndReadToken(app, cookie)

    await forgetJournal(app)
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  function accept(
    link = token,
    password = STAFF_PASSWORD,
    as = '',
  ): Promise<unknown> {
    return askAs(app, as, ACCEPT, { input: { token: link, password } })
  }

  function findAccounts(): Promise<StoredAccount[]> {
    return queryRows<StoredAccount>(
      database,
      `select id, name, role, email_confirmed_at is not null as "isConfirmed"
      from users where email = 'jane@example.com'`,
    )
  }

  async function signIn(password: string): Promise<string> {
    const response = await postLogin(app, INVITEE.email, password)

    return readSessionCookie(response)
  }

  function readMe(as: string): Promise<unknown> {
    return askAs(app, as, '{ me { email role } }')
  }

  test('makes the account of the invited person, who then signs in', async () => {
    expect(await accept()).toEqual(ACCEPTED)

    expect(await findAccounts()).toMatchObject([
      { name: 'Jane Doe', role: 'MANAGER', isConfirmed: true },
    ])
    expect(await readMe(await signIn(STAFF_PASSWORD))).toEqual({
      data: { me: { email: INVITEE.email, role: 'MANAGER' } },
    })
    expect(await queryRows(database, 'select from staff_invitations')).toEqual(
      [],
    )
  })

  test('writes to the journal that the person joined, without secrets', async () => {
    await accept()

    const [account] = await findAccounts()
    const entries = await readEntries(app, cookie)

    expect(entries).toMatchObject([
      {
        section: 'STAFF',
        action: 'STAFF_JOINED',
        subjectId: account?.id,
        subjectName: 'Jane Doe',
        author: { id: account?.id, name: 'Jane Doe', role: 'MANAGER' },
        changes: [{ field: 'ROLE', before: null, after: 'MANAGER' }],
      },
    ])
    expect(JSON.stringify(entries)).not.toContain(token)
    expect(JSON.stringify(entries)).not.toContain(STAFF_PASSWORD)
  })

  test('refuses a link that has been used', async () => {
    await accept()

    expect(await accept(token, 'another-secret')).toMatchObject(DEAD_INVITATION)
    expect(await signIn('another-secret')).toBe('')
  })

  test.each([
    [
      'ended',
      () =>
        database.db.$client.query(
          "update staff_invitations set expires_at = now() - interval '1 second'",
        ),
    ],
    [
      'replaced',
      async () => {
        const id = await readInvitationId(app)

        await askAs(app, cookie, RESEND_INVITATION, { id })
      },
    ],
    [
      'cancelled',
      async () => {
        const id = await readInvitationId(app)

        await askAs(app, cookie, CANCEL_INVITATION, { id })
      },
    ],
  ])('refuses a link that is %s', async (_state, spoil) => {
    await spoil()

    expect(await accept()).toMatchObject(DEAD_INVITATION)
    expect(await findAccounts()).toEqual([])
  })

  test('refuses an unknown link', async () => {
    expect(await accept('unknown')).toMatchObject(DEAD_INVITATION)
  })

  test('keeps the link alive when the password is refused', async () => {
    expect(await accept(token, 'short')).toMatchObject(
      refusal('VALIDATION_FAILED', { password: 'TOO_SHORT' }),
    )
    expect(await accept()).toEqual(ACCEPTED)
  })

  test('lets one of two requests with one link pass', async () => {
    const results = await startWhileUsersAreReadOnly(
      database,
      () => accept(),
      () => accept(),
    )

    const replies = results.map((result) => JSON.stringify(result))

    expect(replies.filter((reply) => reply.includes('INVALID'))).toHaveLength(1)
    expect(await findAccounts()).toHaveLength(1)
    expect(await readEntries(app, cookie)).toHaveLength(1)
  })

  test('lets one of the acceptance and the cancellation pass', async () => {
    const id = await readInvitationId(app)

    const results = await startWhileLocked(
      database,
      'lock table staff_invitations in share mode',
      () => accept(),
      () => askAs(app, cookie, CANCEL_INVITATION, { id }),
    )

    const replies = results.map((result) => JSON.stringify(result))

    expect(replies.filter((reply) => reply.includes('errors'))).toHaveLength(1)

    const accounts = await findAccounts()
    const entries = await readEntries(app, cookie)

    expect(entries).toHaveLength(1)
    expect(entries[0]?.action).toBe(
      accounts.length === 1 ? 'STAFF_JOINED' : 'STAFF_INVITATION_CANCELLED',
    )
  })

  test('makes no account for an invitation cancelled meanwhile', async () => {
    const id = await readInvitationId(app)

    const results = await startInTurnWhileLocked(
      database,
      'select from staff_invitations for update',
      () => askAs(app, cookie, CANCEL_INVITATION, { id }),
      () => accept(),
    )

    expect(results[1]).toMatchObject({ value: DEAD_INVITATION })
    expect(await findAccounts()).toHaveLength(0)
  })

  test('gives an account made in between the role and the new password', async () => {
    const buyer = await registerCustomer(app, INVITEE.email, OLD_PASSWORD)
    await database.db.$client.query(
      "update users set name = 'Jenny' where email = $1",
      [INVITEE.email],
    )
    await insertToken(database, {
      email: INVITEE.email,
      purpose: 'PASSWORD_RESET',
      token: 'an-old-token',
      lifetime: '1 hour',
    })
    const [before] = await findAccounts()

    expect(await accept()).toEqual(ACCEPTED)

    expect(await findAccounts()).toEqual([
      { id: before?.id, name: 'Jenny', role: 'MANAGER', isConfirmed: true },
    ])
    expect(await readMe(buyer)).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await signIn(OLD_PASSWORD)).toBe('')
    expect(await signIn(STAFF_PASSWORD)).not.toBe('')
    expect(
      await queryRows(
        database,
        `select from one_time_tokens where user_id = '${before?.id}'`,
      ),
    ).toEqual([])
    expect(await readEntries(app, cookie)).toMatchObject([
      {
        subjectName: 'Jenny',
        changes: [{ field: 'ROLE', before: 'USER', after: 'MANAGER' }],
      },
    ])
  })

  test('takes an account that appears at the same moment', async () => {
    const [result] = await startWhileLocked(database, BUYER_INSERT, () =>
      accept(),
    )

    expect(result).toEqual({ status: 'fulfilled', value: ACCEPTED })
    expect(await findAccounts()).toMatchObject([
      { name: 'Jenny', role: 'MANAGER', isConfirmed: true },
    ])
  })

  test('ends the session of a registration that is not over yet', async () => {
    const holder = await database.db.$client.connect()
    await holder.query('begin; lock table pgboss.job in share mode')

    const registration = registerCustomer(app, INVITEE.email, OLD_PASSWORD)

    try {
      await waitForLockWaits(database.db, 1)

      expect(await accept()).toEqual(ACCEPTED)
    } finally {
      await holder.query('commit')

      holder.release()
    }

    const buyer = await registration

    expect(buyer).not.toBe('')
    expect(await readMe(buyer)).toMatchObject(refusal('UNAUTHORIZED'))
  })

  test('leaves a role of the staff that the account has', async () => {
    await registerStaff(app, INVITEE.email, 'ADMIN')

    expect(await accept()).toEqual(ACCEPTED)

    expect(await findAccounts()).toMatchObject([{ role: 'ADMIN' }])
    expect(await readEntries(app, cookie)).toMatchObject([
      { action: 'STAFF_JOINED', changes: [] },
    ])
  })

  test('leaves the session of another person who opens the link', async () => {
    expect(await accept(token, STAFF_PASSWORD, cookie)).toEqual(ACCEPTED)

    expect(await readMe(cookie)).toMatchObject({
      data: { me: { email: 'admin@example.com' } },
    })
  })

  test('refuses the sixth attempt in five minutes', async () => {
    const input = { token: 'unknown', password: STAFF_PASSWORD }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await sendQuery(app, ACCEPT, { input })
    }

    expect(await accept()).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
