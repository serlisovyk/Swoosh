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
  createCustomersAnswer,
  createListedCustomer,
  createRefusal,
  installPopoverStubs,
  renderPanel,
  stubCustomersApi,
} from '@/tests/utils'

function getRows() {
  const table = screen.getByRole('table', { name: 'Customers' })

  return within(table).getAllByRole('row').slice(1)
}

function findRow(text: string) {
  return screen.findByRole('row', { name: new RegExp(text) })
}

function getSearch() {
  return screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' })
}

describe('CustomerList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('lists the buyers with their addresses and registration', async () => {
    const api = stubCustomersApi()

    renderPanel('/customers')

    const anna = within(await findRow('Anna Smith'))
    const nameless = within(await findRow('sam@example.com'))
    const headers = screen.getAllByRole('columnheader')

    expect(headers.map((header) => header.textContent)).toEqual([
      'Customer',
      'Email',
      'Registered',
    ])
    expect(
      anna.getByRole('link', { name: 'Anna Smith' }).getAttribute('href'),
    ).toBe('/customers/anna')
    expect(anna.getByText('anna@example.com')).toBeDefined()
    expect(anna.getByText(/^Nov 2, 2026, 9:15\sAM$/)).toBeDefined()
    expect(anna.queryByText('Not confirmed')).toBeNull()
    expect(
      nameless.getByRole('link', { name: 'sam@example.com' }),
    ).toBeDefined()
    expect(nameless.getByText('Not confirmed')).toBeDefined()
    expect(api.list.mock.calls).toEqual([
      [{ input: { page: 1, pageSize: 20, roles: ['USER'] } }],
    ])
  })

  test('takes the search and the page from the address', async () => {
    const api = stubCustomersApi()

    api.list.mockReturnValue(
      createCustomersAnswer([createListedCustomer('anna', 'Anna')], 41),
    )

    renderPanel('/customers?search=ann&page=2')

    await findRow('Anna')

    expect(getSearch().value).toBe('ann')
    expect(screen.getByText('21 to 21 of 41')).toBeDefined()
    expect(api.list).toHaveBeenCalledWith({
      input: { page: 2, pageSize: 20, roles: ['USER'], search: 'ann' },
    })
  })

  test('starts a new search from the first page', async () => {
    const api = stubCustomersApi()

    api.list.mockReturnValue(
      createCustomersAnswer([createListedCustomer('anna', 'Anna')], 41),
    )

    const { router } = renderPanel('/customers?page=3')

    await findRow('Anna')

    fireEvent.change(getSearch(), { target: { value: ' ann ' } })

    await waitFor(() =>
      expect(router.state.location.search).toBe('?search=ann'),
    )

    expect(api.list).toHaveBeenLastCalledWith({
      input: { page: 1, pageSize: 20, roles: ['USER'], search: 'ann' },
    })
  })

  test('says that there are no customers yet', async () => {
    const api = stubCustomersApi()

    api.list.mockReturnValue(createCustomersAnswer([]))

    renderPanel('/customers')

    expect(await screen.findByText('No customers yet')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()
  })

  test('offers to clear a search that finds nothing', async () => {
    const api = stubCustomersApi()

    api.list.mockReturnValue(createCustomersAnswer([]))

    const { router } = renderPanel('/customers?search=nobody')

    expect(await screen.findByText('Nothing found')).toBeDefined()

    api.list.mockReturnValue(createCustomersAnswer())
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))

    await findRow('Anna Smith')

    expect(router.state.location.search).toBe('')
    expect(getSearch().value).toBe('')
    expect(document.activeElement).toBe(getSearch())
  })

  test('says that it failed and asks again', async () => {
    const api = stubCustomersApi()

    api.list.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/customers')

    const retry = await screen.findByRole('button', { name: 'Try again' })

    api.list.mockReturnValue(createCustomersAnswer())
    fireEvent.click(retry)

    expect(await findRow('Anna Smith')).toBeDefined()
    expect(getRows()).toHaveLength(2)
  })

  test('goes to the last page from one past it', async () => {
    const api = stubCustomersApi()

    api.list.mockReturnValue(createCustomersAnswer([], 21))

    const { router } = renderPanel('/customers?page=9')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })
})
