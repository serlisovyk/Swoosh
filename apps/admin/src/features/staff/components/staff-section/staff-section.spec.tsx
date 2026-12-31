import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createInvitationsAnswer,
  createRefusal,
  createStaffAnswer,
  findInvitationRow,
  findStaffRow,
  forgetGuestView,
  getTableRows,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubStaffApi,
} from '@/tests/utils'

function queryInvitations() {
  return screen.queryByRole('table', { name: 'Invitations' })
}

describe('StaffSection', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('lists the staff with their roles and marks oneself', async () => {
    const api = stubStaffApi()

    renderPanel('/staff')

    const nina = await findStaffRow('Nina Doe')
    const nameless = await findStaffRow('sam@example.com')
    const own = await findStaffRow('Jane Doe')

    expect(nina.getByText('nina@example.com')).toBeDefined()
    expect(nina.getByText('Manager')).toBeDefined()
    expect(nina.queryByText('You')).toBeNull()
    expect(nameless.getAllByText('sam@example.com')).toHaveLength(1)
    expect(nameless.getByText('Administrator')).toBeDefined()
    expect(own.getByText('You')).toBeDefined()
    expect(api.staff).toHaveBeenCalledWith({
      input: { page: 1, pageSize: 20, roles: ['ADMIN', 'MANAGER'] },
    })
  })

  test('lists the invitations above with the end of their links', async () => {
    const api = stubStaffApi()

    renderPanel('/staff')

    const waiting = await findInvitationRow('Mary Major')
    const ended = await findInvitationRow('John Roe')
    const tables = screen.getAllByRole('table')

    expect(waiting.getByText('mary@example.com')).toBeDefined()
    expect(waiting.getByText('Manager')).toBeDefined()
    expect(waiting.getByText(/^Waiting until January 3, /)).toBeDefined()
    expect(ended.getByText('The link has ended')).toBeDefined()
    expect(ended.getByText('Administrator')).toBeDefined()
    expect(tables.map((table) => table.getAttribute('aria-label'))).toEqual([
      'Invitations',
      'Staff',
    ])
    expect(api.request).toHaveBeenCalledWith(
      expect.objectContaining({
        operationName: 'StaffInvitations',
        variables: { input: { pageSize: 100 } },
      }),
    )
  })

  test('has no table of invitations while the answer is awaited', async () => {
    const api = stubStaffApi()
    api.invitations.mockReturnValue(new Promise(() => {}))

    renderPanel('/staff')
    await findStaffRow('Nina Doe')

    expect(queryInvitations()).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Invitations' })).toBeNull()
  })

  test('keeps the invitations in place while a failure is retried', async () => {
    const api = stubStaffApi()
    api.invitations.mockReturnValueOnce(createRefusal('INTERNAL'))
    api.invitations.mockReturnValue(new Promise(() => {}))

    renderPanel('/staff')
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(api.invitations).toHaveBeenCalledTimes(2))

    expect(queryInvitations()).not.toBeNull()
    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Invitations' }),
    )
  })

  test('has no table of invitations without any', async () => {
    const api = stubStaffApi()
    api.invitations.mockReturnValue(createInvitationsAnswer([]))

    renderPanel('/staff')
    await findStaffRow('Nina Doe')

    expect(queryInvitations()).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Invitations' })).toBeNull()
  })

  test('shows the failure of the invitations alone and reads them again', async () => {
    const api = stubStaffApi()
    api.invitations.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/staff')
    await findStaffRow('Nina Doe')
    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(getTableRows('Staff')).toHaveLength(3)

    fireEvent.click(retry)

    expect(await findInvitationRow('Mary Major')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  test('shows the failure of the staff alone and reads it again', async () => {
    const api = stubStaffApi()
    api.staff.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/staff')
    await findInvitationRow('Mary Major')
    const retry = await screen.findByRole('button', { name: 'Try again' })

    fireEvent.click(retry)

    expect(await findStaffRow('Nina Doe')).toBeDefined()
  })

  test('reads the page of the address', async () => {
    const api = stubStaffApi()
    api.staff.mockReturnValue(createStaffAnswer(undefined, 41))

    renderPanel('/staff?page=2')
    await findStaffRow('Nina Doe')

    expect(screen.getByText('21 to 23 of 41')).toBeDefined()
    expect(api.staff).toHaveBeenCalledWith({
      input: { page: 2, pageSize: 20, roles: ['ADMIN', 'MANAGER'] },
    })
  })

  test('goes back to the last page from one past it', async () => {
    const api = stubStaffApi()
    api.staff.mockReturnValue(createStaffAnswer(undefined, 21))

    const { router } = renderPanel('/staff?page=5')
    await findStaffRow('Nina Doe')

    await screen.findByText('21 to 23 of 21')

    expect(router.state.location.search).toBe('?page=2')
  })

  test('is for administrators only, and asks nothing for a manager', async () => {
    const api = stubStaffApi(UserRole.MANAGER)

    renderPanel('/staff')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Staff' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('is for the staff only, and asks nothing for a guest', async () => {
    const api = stubStaffApi(null)
    enterGuestView()

    renderPanel('/staff')

    expect(
      await screen.findByText('This section is for the staff only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Staff' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })
})
