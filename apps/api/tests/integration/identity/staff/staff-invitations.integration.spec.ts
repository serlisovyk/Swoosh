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
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  queryRows,
  startWhileLocked,
} from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  readQueuedLetters,
  waitForAllJobs,
} from '@tests/support/utils/jobs.utils'
import {
  forgetJournal,
  readEntries,
  registerStaff,
} from '@tests/support/utils/journal.utils'
import {
  CANCEL_INVITATION,
  INVITATIONS,
  INVITEE,
  RESEND_INVITATION,
} from '@tests/support/utils/staff.constants'
import {
  invite,
  readInvitationId,
  readInvitationTokens,
} from '@tests/support/utils/staff.utils'
import { toHash } from '@tests/support/utils/tokens.utils'

const DAY_SECONDS = 24 * 60 * 60

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

interface StoredInvitation {
  email: string
  role: string
  tokenHash: string
  secondsLeft: number
}

describe('invitations of the staff', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    cookie = await registerStaff(app, 'admin@example.com', 'ADMIN')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  function findInvitations(): Promise<StoredInvitation[]> {
    return queryRows<StoredInvitation>(
      database,
      `select email, role, token_hash as "tokenHash",
        extract(epoch from expires_at - now())::float as "secondsLeft"
      from staff_invitations`,
    )
  }

  function list(as = cookie, input: object = {}): Promise<unknown> {
    return askAs(app, as, INVITATIONS, { input })
  }

  function resend(id: string, as = cookie): Promise<unknown> {
    return askAs(app, as, RESEND_INVITATION, { id })
  }

  function cancel(id: string, as = cookie): Promise<unknown> {
    return askAs(app, as, CANCEL_INVITATION, { id })
  }

  test('keeps the hash of a link that lives 3 days and makes no account', async () => {
    const reply = await invite(app, cookie, { email: ' Jane@Example.com ' })

    expect(reply).toMatchObject({
      data: {
        inviteStaffMember: {
          name: 'Jane Doe',
          email: 'jane@example.com',
          role: 'MANAGER',
        },
      },
    })

    const [token = ''] = await readInvitationTokens(app)
    const [invitation] = await findInvitations()

    expect(invitation?.tokenHash).toBe(toHash(token))
    expect(invitation?.secondsLeft).toBeGreaterThan(3 * DAY_SECONDS - 60)
    expect(invitation?.secondsLeft).toBeLessThan(3 * DAY_SECONDS + 60)
    expect(JSON.stringify(reply)).not.toContain(token)
    expect(
      await queryRows(
        database,
        "select from users where email = 'jane@example.com'",
      ),
    ).toEqual([])
  })

  test('writes to the journal whom it invited, without the link', async () => {
    await invite(app, cookie)

    const entries = await readEntries(app, cookie)
    const [token = ''] = await readInvitationTokens(app)

    expect(entries).toMatchObject([
      {
        section: 'STAFF',
        action: 'STAFF_INVITED',
        subjectId: await readInvitationId(app),
        subjectName: 'Jane Doe',
        changes: [
          { field: 'EMAIL', before: null, after: 'jane@example.com' },
          { field: 'ROLE', before: null, after: 'MANAGER' },
        ],
      },
    ])
    expect(JSON.stringify(entries)).not.toContain(token)
  })

  test.each(['USER', 'MANAGER', 'ADMIN'])(
    'refuses the email of an account of the role %s',
    async (role) => {
      await registerStaff(app, INVITEE.email, role)

      expect(await invite(app, cookie)).toMatchObject(
        refusal('VALIDATION_FAILED', { email: 'TAKEN' }),
      )
      expect(await findInvitations()).toEqual([])
    },
  )

  test('refuses an email that is invited already, in any case', async () => {
    await invite(app, cookie)

    expect(
      await invite(app, cookie, { email: 'JANE@example.com' }),
    ).toMatchObject(refusal('VALIDATION_FAILED', { email: 'INVITED' }))
    expect(await readInvitationTokens(app)).toHaveLength(1)
    expect(await readEntries(app, cookie)).toHaveLength(1)
  })

  test('invites one of two invitations of an email at once', async () => {
    const results = await startWhileLocked(
      database,
      'lock table staff_invitations in share mode',
      () => invite(app, cookie),
      () => invite(app, cookie),
    )

    const replies = results.map((result) => JSON.stringify(result))

    expect(replies.filter((reply) => reply.includes('INVITED'))).toHaveLength(1)
    expect(await findInvitations()).toHaveLength(1)
    expect(await readInvitationTokens(app)).toHaveLength(1)
  })

  test.each([
    [{ role: 'USER' }, { role: 'INVALID' }],
    [{ name: ' ' }, { name: 'REQUIRED' }],
    [{ name: 'see evil.example.com' }, { name: 'INVALID' }],
    [{ email: 'jane' }, { email: 'INVALID' }],
  ])('refuses %o', async (changes, fields) => {
    expect(await invite(app, cookie, changes)).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
    expect(await findInvitations()).toEqual([])
  })

  test('lists those who have not come, the newest first, by pages', async () => {
    await invite(app, cookie)
    await invite(app, cookie, { email: 'john@example.com', role: 'ADMIN' })
    await database.db.$client.query(
      "update staff_invitations set expires_at = now() - interval '1 day' where email = $1",
      [INVITEE.email],
    )

    expect(await list()).toEqual({
      data: {
        staffInvitations: {
          total: 2,
          items: [
            { email: 'john@example.com', role: 'ADMIN' },
            { email: 'jane@example.com', role: 'MANAGER' },
          ],
        },
      },
    })
    expect(await list(cookie, { page: 2, pageSize: 1 })).toMatchObject({
      data: { staffInvitations: { items: [{ email: INVITEE.email }] } },
    })
  })

  test('sends a new link with new 3 days and ends the old one', async () => {
    await invite(app, cookie)
    await database.db.$client.query(
      "update staff_invitations set expires_at = now() - interval '1 day'",
    )

    const [old] = await findInvitations()
    const id = await readInvitationId(app)

    expect(await resend(id)).toMatchObject({
      data: { resendStaffInvitation: { id } },
    })

    const [renewed] = await findInvitations()
    const tokens = await readInvitationTokens(app)

    expect(renewed?.tokenHash).not.toBe(old?.tokenHash)
    expect(renewed?.secondsLeft).toBeGreaterThan(3 * DAY_SECONDS - 60)
    expect(tokens.map(toHash)).toContain(renewed?.tokenHash)
    expect(tokens).toHaveLength(2)
  })

  test('writes a new link to the journal without the link', async () => {
    await invite(app, cookie)
    const id = await readInvitationId(app)
    await forgetJournal(app)

    await resend(id)

    const entries = await readEntries(app, cookie)

    expect(entries).toMatchObject([
      {
        section: 'STAFF',
        action: 'STAFF_INVITATION_RESENT',
        author: { role: 'ADMIN' },
        subjectId: id,
        subjectName: 'Jane Doe',
        changes: [],
      },
    ])

    for (const token of await readInvitationTokens(app)) {
      expect(JSON.stringify(entries)).not.toContain(token)
    }
  })

  test('cancels an invitation and writes it to the journal', async () => {
    await invite(app, cookie)
    const id = await readInvitationId(app)
    await forgetJournal(app)

    expect(await cancel(id)).toEqual({ data: { cancelStaffInvitation: true } })
    expect(await findInvitations()).toEqual([])
    expect(await readEntries(app, cookie)).toMatchObject([
      {
        action: 'STAFF_INVITATION_CANCELLED',
        subjectId: id,
        subjectName: 'Jane Doe',
        changes: [],
      },
    ])
  })

  test('cancels once when asked twice at once', async () => {
    await invite(app, cookie)
    const id = await readInvitationId(app)
    await forgetJournal(app)

    const results = await startWhileLocked(
      database,
      'lock table staff_invitations in share mode',
      () => cancel(id),
      () => cancel(id),
    )

    const replies = results.map((result) => JSON.stringify(result))

    expect(replies.filter((reply) => reply.includes('NOT_FOUND'))).toHaveLength(
      1,
    )
    expect(await readEntries(app, cookie)).toHaveLength(1)
  })

  test.each([
    ['sent again', resend],
    ['cancelled', cancel],
  ])('answers that an unknown invitation is not %s', async (_name, change) => {
    expect(await change(UNKNOWN_ID)).toMatchObject(refusal('NOT_FOUND'))
    expect(await readInvitationTokens(app)).toEqual([])
    expect(await readEntries(app, cookie)).toEqual([])
  })

  test.each([
    ['a manager', 'MANAGER', 'FORBIDDEN'],
    ['a buyer', 'USER', 'FORBIDDEN'],
    ['a guest', undefined, 'UNAUTHORIZED'],
  ])('refuses %s', async (_name, role, code) => {
    await invite(app, cookie)
    const id = await readInvitationId(app)

    const as = role ? await registerStaff(app, 'other@example.com', role) : ''

    const replies = [
      await invite(app, as, { email: 'john@example.com' }),
      await list(as),
      await resend(id, as),
      await cancel(id, as),
    ]

    for (const reply of replies) expect(reply).toMatchObject(refusal(code))

    expect(await findInvitations()).toHaveLength(1)
  })

  test('sends nothing to an invited person who forgot the password', async () => {
    await invite(app, cookie)
    await database.db.$client.query('delete from pgboss.job')

    await askAs(
      app,
      '',
      `mutation { requestPasswordReset(input: { email: "${INVITEE.email}" }) }`,
    )
    await waitForAllJobs(database, 'request-password-reset')

    expect(await readQueuedLetters(database)).toEqual([])
  })

  test('counts no invited administrator as one', async () => {
    await invite(app, cookie, { role: 'ADMIN' })

    const [admin] = await queryRows<{ id: string }>(
      database,
      "select id from users where role = 'ADMIN'",
    )

    expect(
      await askAs(
        app,
        cookie,
        'mutation ($input: ChangeUserRoleInput!) { changeUserRole(input: $input) { id } }',
        { input: { userId: admin?.id, role: 'MANAGER' } },
      ),
    ).toMatchObject(refusal('CONFLICT'))
  })
})
