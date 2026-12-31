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
  createRefusal,
  createStaffAnswer,
  findStaffRow,
  getTableRows,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubStaffApi,
  NAMELESS,
  OWN_ACCOUNT,
} from '@/tests/utils'

type DialogQueries = Awaited<ReturnType<typeof openRoleDialog>>

function changedTo(role: UserRole) {
  return { data: { changeUserRole: { __typename: 'User', id: 'nina', role } } }
}

async function openRoleDialog(name: string, rowText = name) {
  const row = await findStaffRow(rowText)

  fireEvent.click(row.getByRole('button', { name: `Change role of ${name}` }))

  return within(
    screen.getByRole('dialog', { name: `Change the role of ${name}` }),
  )
}

function choose(dialog: DialogQueries, label: string) {
  fireEvent.click(dialog.getByRole('radio', { name: label }))
}

function submit(dialog: DialogQueries) {
  fireEvent.click(dialog.getByRole('button', { name: 'Change role' }))
}

describe('RoleDialog', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test.each([
    ['Administrator', 'will see and change everything, this section included.'],
    ['Manager', 'will see orders, requests and reviews.'],
    [
      'No access',
      "loses access to the panel at once. The account stays as a buyer's, with its orders.",
    ],
  ])('says what "%s" will do', async (label, outcome) => {
    stubStaffApi()

    renderPanel('/staff')
    const dialog = await openRoleDialog('Nina Doe')

    choose(dialog, label)

    expect(await dialog.findByText(`Nina Doe ${outcome}`)).toBeDefined()
  })

  test.each([
    ['Manager', 'You will lose access to this section at once.'],
    ['No access', 'You will lose access to the panel at once.'],
  ])('warns about "%s" for oneself', async (label, outcome) => {
    stubStaffApi()

    renderPanel('/staff')
    const dialog = await openRoleDialog('Jane Doe')

    choose(dialog, label)

    expect(await dialog.findByText(outcome)).toBeDefined()
  })

  test('starts at the role of the person', async () => {
    stubStaffApi()

    renderPanel('/staff')
    const dialog = await openRoleDialog('sam@example.com')

    expect(
      dialog.getByRole<HTMLInputElement>('radio', { name: 'Administrator' })
        .checked,
    ).toBe(true)
  })

  test.each([
    [UserRole.MANAGER, 'Manager', 'sam@example.com is a manager now'],
    [
      UserRole.ADMIN,
      'Administrator',
      'sam@example.com is an administrator now',
    ],
  ])(
    'gives the role %s and reads the list again',
    async (role, label, done) => {
      const api = stubStaffApi()
      api.change.mockReturnValue(changedTo(role))

      renderPanel('/staff')
      const dialog = await openRoleDialog('sam@example.com')

      choose(dialog, label)
      submit(dialog)

      expect(await screen.findAllByText(done)).not.toHaveLength(0)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(api.staff).toHaveBeenCalledTimes(2)
      expect(api.change).toHaveBeenCalledWith('ChangeUserRole', {
        input: { userId: 'sam', role },
      })
    },
  )

  test('takes access away and goes to a neighbour', async () => {
    const api = stubStaffApi()
    api.change.mockReturnValue(changedTo(UserRole.USER))

    renderPanel('/staff')
    const dialog = await openRoleDialog('Nina Doe')
    api.staff.mockReturnValue(createStaffAnswer([NAMELESS, OWN_ACCOUNT]))

    choose(dialog, 'No access')
    submit(dialog)

    expect(
      await screen.findAllByText('Nina Doe has no access now'),
    ).not.toHaveLength(0)
    expect(getTableRows('Staff')).toHaveLength(2)
    expect(document.activeElement).toBe(
      screen.getByRole('button', {
        name: 'Change role of sam@example.com',
      }),
    )
  })

  test('stays open for the last administrator', async () => {
    const api = stubStaffApi()
    api.change.mockReturnValue(createRefusal('CONFLICT'))

    renderPanel('/staff')
    const dialog = await openRoleDialog('Jane Doe')

    choose(dialog, 'Manager')
    submit(dialog)

    expect(
      await dialog.findByText(
        'The last administrator keeps the role. Make someone else an administrator first.',
      ),
    ).toBeDefined()
    expect(screen.getByRole('dialog')).toBeDefined()
  })

  test('reads the list again for an account that is gone', async () => {
    const api = stubStaffApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/staff')
    const dialog = await openRoleDialog('Nina Doe')

    submit(dialog)

    expect(await dialog.findByRole('alert')).toBeDefined()
    expect(api.staff).toHaveBeenCalledTimes(2)
  })

  test('sends once, and stays open while it sends', async () => {
    const api = stubStaffApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/staff')
    const dialog = await openRoleDialog('Nina Doe')

    submit(dialog)
    await dialog.findByRole('button', { busy: true })
    fireEvent.click(dialog.getByRole('button', { busy: true }))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(screen.getByRole('dialog')).toBeDefined()

    await waitFor(() => expect(api.change).toHaveBeenCalledTimes(1))
  })

  test.each([
    ['Manager', UserRole.MANAGER, 'This section is for administrators only.'],
    ['No access', UserRole.USER, 'No access'],
  ])(
    'opens the panel anew after one takes "%s" for oneself',
    async (label, role, shown) => {
      const api = stubStaffApi()
      api.change.mockImplementation(() => {
        api.account.role = role
        api.staff.mockReturnValue(createRefusal('FORBIDDEN'))

        return changedTo(role)
      })

      renderPanel('/staff')
      const dialog = await openRoleDialog('Jane Doe')

      choose(dialog, label)
      submit(dialog)

      expect(
        await screen.findByText(shown, { selector: 'p, h1' }),
      ).toBeDefined()
      expect(screen.queryByRole('dialog')).toBeNull()
    },
  )
})
