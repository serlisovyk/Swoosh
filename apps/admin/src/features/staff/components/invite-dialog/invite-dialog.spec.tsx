import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import {
  createAccount,
  createInvitation,
  createInvitationsAnswer,
  createRefusal,
  createStaffAnswer,
  findInvitationRow,
  findStaffRow,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubStaffApi,
} from '@/tests/utils'

const NINA_INVITATION = createInvitation('nina', 'Nina Doe')

const BUYER = createAccount('nina', 'Nina Doe', UserRole.USER)

const NAMESAKE = createAccount(
  'joann',
  'Jo Ann',
  UserRole.USER,
  'joann@example.com',
)

const ANN = createAccount('ann', 'Ann Lee', UserRole.USER)

async function openInvite() {
  await findStaffRow('Nina Doe')

  fireEvent.click(screen.getByRole('button', { name: 'Invite a person' }))

  return screen.getByRole('dialog', { name: 'Invite a person' })
}

function fill(dialog: HTMLElement, name: string, email: string) {
  const form = within(dialog)

  fireEvent.change(form.getByRole('textbox', { name: 'Name' }), {
    target: { value: name },
  })
  fireEvent.change(form.getByRole('textbox', { name: 'Email' }), {
    target: { value: email },
  })
}

function send(dialog: HTMLElement) {
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Send invitation' }),
  )
}

function refuseEmail(code: string) {
  return createRefusal('VALIDATION_FAILED', { email: code })
}

async function takeTakenEmail(email: string) {
  const api = stubStaffApi()
  api.change.mockReturnValue(refuseEmail('TAKEN'))

  renderPanel('/staff')
  const dialog = await openInvite()
  fill(dialog, 'Someone', email)
  send(dialog)

  const button = await within(dialog).findByRole('button', {
    name: 'Change its role',
  })

  expect(
    within(dialog).getByText('This email has an account already.'),
  ).toBeDefined()

  return { api, dialog, button }
}

describe('InviteDialog', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('sends an invitation of a manager and shows it in the list', async () => {
    const api = stubStaffApi()
    api.invitations.mockReturnValueOnce(createInvitationsAnswer([]))
    api.invitations.mockReturnValue(createInvitationsAnswer([NINA_INVITATION]))
    api.change.mockReturnValue({
      data: { inviteStaffMember: NINA_INVITATION },
    })

    renderPanel('/staff')
    const dialog = await openInvite()

    expect(
      within(dialog).getByRole<HTMLInputElement>('radio', { name: 'Manager' })
        .checked,
    ).toBe(true)

    fill(dialog, 'Nina Doe', 'Nina@example.com')
    send(dialog)

    expect(await findInvitationRow('Nina Doe')).toBeDefined()
    expect(
      screen.getAllByText('Invitation sent to nina@example.com'),
    ).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).toHaveBeenCalledWith('InviteStaffMember', {
      input: {
        name: 'Nina Doe',
        email: 'Nina@example.com',
        role: UserRole.MANAGER,
      },
    })
  })

  test.each([
    [
      refuseEmail('INVITED'),
      'This email is invited already. Send the invitation again from the list.',
    ],
    [
      createRefusal('VALIDATION_FAILED', { name: 'INVALID' }),
      'A name can not hold a web address.',
    ],
    [createRefusal('INTERNAL'), 'Something went wrong. Try again.'],
  ])('keeps the form after %j', async (refusal, message) => {
    const api = stubStaffApi()
    api.change.mockReturnValue(refusal)

    renderPanel('/staff')
    const dialog = await openInvite()
    fill(dialog, 'Nina Doe', 'nina@example.com')
    send(dialog)

    expect(await within(dialog).findByText(message)).toBeDefined()
    expect(
      within(dialog).queryByRole('button', { name: 'Change its role' }),
    ).toBeNull()
  })

  test('asks for a name and an email', async () => {
    const api = stubStaffApi()

    renderPanel('/staff')
    const dialog = await openInvite()
    send(dialog)

    expect(await within(dialog).findByText('Enter a name.')).toBeDefined()
    expect(within(dialog).getByText('Enter an email.')).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('goes from a taken email to the role of exactly that account', async () => {
    const { api, dialog, button } = await takeTakenEmail('Ann@example.com')
    api.staff.mockReturnValue(createStaffAnswer([NAMESAKE, ANN]))

    fireEvent.click(
      within(dialog).getByRole('radio', { name: 'Administrator' }),
    )
    fireEvent.click(button)

    const roles = await screen.findByRole('dialog', {
      name: 'Change the role of Ann Lee',
    })

    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(
      within(roles).getByRole<HTMLInputElement>('radio', {
        name: 'Administrator',
      }).checked,
    ).toBe(true)
    expect(api.staff).toHaveBeenLastCalledWith({
      input: { search: 'ann@example.com', pageSize: 100 },
    })
  })

  test('says why a buyer with an unconfirmed email gets no role', async () => {
    const { api, button } = await takeTakenEmail('nina@example.com')
    api.staff.mockReturnValue(createStaffAnswer([BUYER]))

    fireEvent.click(button)
    const roles = await screen.findByRole('dialog', {
      name: 'Change the role of Nina Doe',
    })
    api.change.mockReturnValue(createRefusal('CONFLICT'))

    fireEvent.click(within(roles).getByRole('button', { name: 'Change role' }))

    expect(
      await within(roles).findByText(
        'This person has not confirmed the email yet, so the role can not be given.',
      ),
    ).toBeDefined()
  })

  test('stays open and searches once while it looks for the account', async () => {
    const { api, dialog, button } = await takeTakenEmail('nina@example.com')
    api.staff.mockReturnValue(new Promise(() => {}))
    const searched = api.staff.mock.calls.length

    fireEvent.click(button)
    fireEvent.click(button)
    fireEvent.keyDown(dialog, { key: 'Escape' })
    within(dialog)
      .getAllByRole('button', { name: 'Close' })
      .forEach((close) => fireEvent.click(close))

    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(button.getAttribute('aria-busy')).toBe('true')

    await waitFor(() => expect(api.staff).toHaveBeenCalledTimes(searched + 1))
  })

  test('hides the button of the role once the email changes', async () => {
    const { dialog } = await takeTakenEmail('nina@example.com')

    fill(dialog, 'Nina Doe', 'other@example.com')

    expect(
      within(dialog).queryByRole('button', { name: 'Change its role' }),
    ).toBeNull()
  })

  test('says that the account is gone', async () => {
    const { api, button } = await takeTakenEmail('nina@example.com')
    api.staff.mockReturnValue(createStaffAnswer([]))

    fireEvent.click(button)

    expect(
      await screen.findAllByText(
        'This account is gone. Send the invitation again.',
      ),
    ).not.toHaveLength(0)
    expect(
      screen.getByRole('dialog', { name: 'Invite a person' }),
    ).toBeDefined()
  })
})
