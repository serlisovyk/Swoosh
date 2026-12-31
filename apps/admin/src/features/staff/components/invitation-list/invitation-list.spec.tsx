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
import {
  createInvitationsAnswer,
  createRefusal,
  findInvitationRow,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubStaffApi,
  ENDED,
  WAITING,
} from '@/tests/utils'

const RESENT = { ...ENDED, expiresAt: '2099-01-03T18:00:00' }

function getButton(name: string) {
  return screen.getByRole('button', { name })
}

async function openStaff() {
  const api = stubStaffApi()

  renderPanel('/staff')
  await findInvitationRow('Mary Major')

  return api
}

async function askToCancel(name: string) {
  fireEvent.click(getButton(`Cancel the invitation of ${name}`))

  return within(screen.getByRole('dialog'))
}

describe('InvitationList', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('sends the letter again at once and shows the new end', async () => {
    const api = await openStaff()
    api.change.mockReturnValue({ data: { resendStaffInvitation: RESENT } })
    const button = getButton('Send again to John Roe')
    button.focus()

    fireEvent.click(button)
    fireEvent.click(button)

    expect(
      await screen.findAllByText('Invitation sent to john@example.com'),
    ).not.toHaveLength(0)
    expect(screen.queryByText('The link has ended')).toBeNull()
    expect(document.activeElement).toBe(button)
    expect(api.change).toHaveBeenCalledTimes(1)
    expect(api.change).toHaveBeenCalledWith('ResendStaffInvitation', {
      id: 'john',
    })
  })

  test('asks with the name before it cancels', async () => {
    const api = await openStaff()

    const dialog = await askToCancel('Mary Major')

    expect(
      dialog.getByRole('heading', {
        name: 'Cancel the invitation of Mary Major?',
      }),
    ).toBeDefined()
    expect(
      dialog.getByText('The link in the letter stops working.'),
    ).toBeDefined()

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('cancels and goes to the neighbour', async () => {
    const api = await openStaff()
    api.change.mockReturnValue({ data: { cancelStaffInvitation: true } })
    const dialog = await askToCancel('Mary Major')
    api.invitations.mockReturnValue(createInvitationsAnswer([ENDED]))

    fireEvent.click(dialog.getByRole('button', { name: 'Cancel invitation' }))

    await waitFor(() => expect(screen.queryByText('Mary Major')).toBeNull())

    expect(screen.getAllByText('Invitation cancelled')).not.toHaveLength(0)
    expect(document.activeElement).toBe(
      getButton('Cancel the invitation of John Roe'),
    )
    expect(api.change).toHaveBeenCalledWith('CancelStaffInvitation', {
      id: 'mary',
    })
  })

  test('goes to the button of a new one after the last invitation', async () => {
    const api = stubStaffApi()
    api.invitations.mockReturnValue(createInvitationsAnswer([WAITING]))
    api.change.mockReturnValue({ data: { cancelStaffInvitation: true } })

    renderPanel('/staff')
    await findInvitationRow('Mary Major')
    const dialog = await askToCancel('Mary Major')

    fireEvent.click(dialog.getByRole('button', { name: 'Cancel invitation' }))

    await waitFor(() =>
      expect(screen.queryByRole('table', { name: 'Invitations' })).toBeNull(),
    )

    expect(document.activeElement).toBe(getButton('Invite a person'))
  })

  test.each([
    'Send again to Mary Major',
    'Cancel the invitation of Mary Major',
  ])('reads both lists again when "%s" finds nothing', async (name) => {
    const api = await openStaff()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))
    api.invitations.mockReturnValue(createInvitationsAnswer([ENDED]))

    fireEvent.click(getButton(name))
    const confirm = screen.queryByRole('button', {
      name: 'Cancel invitation',
    })
    if (confirm) fireEvent.click(confirm)

    await waitFor(() => expect(screen.queryByText('Mary Major')).toBeNull())

    expect(
      screen.getAllByText('This invitation is no longer waiting'),
    ).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.staff).toHaveBeenCalledTimes(2)
  })

  test('keeps the question open after any other failure', async () => {
    const api = await openStaff()
    api.change.mockReturnValue(createRefusal('INTERNAL'))
    const dialog = await askToCancel('Mary Major')

    fireEvent.click(dialog.getByRole('button', { name: 'Cancel invitation' }))

    expect(
      await screen.findAllByText('Something went wrong. Try again.'),
    ).not.toHaveLength(0)
    expect(screen.getByRole('dialog')).toBeDefined()
  })

  test('says why the letter was not sent', async () => {
    const api = await openStaff()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    fireEvent.click(getButton('Send again to Mary Major'))

    expect(
      await screen.findAllByText('Something went wrong. Try again.'),
    ).not.toHaveLength(0)
  })
})
