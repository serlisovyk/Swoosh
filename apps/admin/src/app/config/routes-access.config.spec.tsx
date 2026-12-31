import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react'
import { CategoriesDocument, UserRole } from '@/shared/graphql/generated'
import {
  createOrdersAnswer,
  createRefusal,
  createUserAnswer,
  findRow,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'

function stubAccessApi(role: UserRole) {
  const api = stubApi()
  const account = { role }

  api.answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') return createUserAnswer(account.role)

    if (operationName === 'Categories') return createRefusal('FORBIDDEN')

    return createOrdersAnswer()
  })

  return { ...api, account }
}

async function openCategories(role: UserRole, newRole: UserRole) {
  const api = stubAccessApi(role)

  const panel = renderPanel('/orders')

  await screen.findByRole('heading', { name: 'Orders' })

  api.account.role = newRole

  fireEvent.click(screen.getByRole('link', { name: 'Categories' }))

  return { ...api, ...panel }
}

describe('a person whose access changed', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('sees "No access" after losing the panel', async () => {
    await openCategories(UserRole.ADMIN, UserRole.USER)

    expect(
      await screen.findByRole('heading', { name: 'No access' }),
    ).toBeDefined()
  })

  test('gets the menu of a manager instead of the one of an administrator', async () => {
    await openCategories(UserRole.ADMIN, UserRole.MANAGER)

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Categories' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Journal' })).toBeDefined()
  })

  test('reads the open page again for the new role', async () => {
    const api = stubAccessApi(UserRole.ADMIN)

    const { client } = renderPanel('/orders')

    await findRow('10214')

    api.account.role = UserRole.MANAGER

    await act(async () => {
      await expect(client.query({ query: CategoriesDocument })).rejects.toThrow(
        'Refused',
      )
    })

    await waitFor(() =>
      expect(screen.queryByRole('link', { name: 'Categories' })).toBeNull(),
    )

    await findRow('10214')

    const names = api.request.mock.calls.map(([call]) => call.operationName)

    expect(names.filter((name) => name === 'AdminOrders')).toHaveLength(2)
  })

  test('keeps the failure when the role is the same', async () => {
    const { request } = await openCategories(UserRole.ADMIN, UserRole.ADMIN)

    expect(
      await screen.findByRole('button', { name: 'Try again' }),
    ).toBeDefined()

    await waitFor(() => {
      const names = request.mock.calls.map(([call]) => call.operationName)

      expect(names.filter((name) => name === 'CurrentUser')).toHaveLength(2)
    })

    expect(screen.getByRole('link', { name: 'Categories' })).toBeDefined()
  })
})
