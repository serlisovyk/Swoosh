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
  createRefusal,
  createSubscriber,
  createSubscribersAnswer,
  findSubscriberRow,
  getSubscriberRows,
  installPopoverStubs,
  renderPanel,
  stubSubscribersApi,
} from '@/tests/utils'

function getSearch() {
  return screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' })
}

describe('SubscriberList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('lists the addresses with when they were left', async () => {
    const api = stubSubscribersApi()

    renderPanel('/subscribers')

    const nina = within(await findSubscriberRow('nina@example.com'))
    const headers = screen.getAllByRole('columnheader')

    expect(headers.map((header) => header.textContent)).toEqual([
      'Email',
      'Subscribed',
      'Actions',
    ])
    expect(nina.getByText('nina@example.com')).toBeDefined()
    expect(nina.getByText(/^Dec 30, 2026, 2:06\sPM$/)).toBeDefined()
    expect(nina.queryByRole('link')).toBeNull()
    expect(getSubscriberRows()).toHaveLength(2)
    expect(api.list.mock.calls).toEqual([
      [{ input: { page: 1, pageSize: 20 } }],
    ])
  })

  test('takes the search and the page from the address', async () => {
    const api = stubSubscribersApi()

    api.list.mockReturnValue(
      createSubscribersAnswer([createSubscriber('nina')], 41),
    )

    renderPanel('/subscribers?search=nin&page=2')

    await findSubscriberRow('nina@')

    expect(getSearch().value).toBe('nin')
    expect(screen.getByText('21 to 21 of 41')).toBeDefined()
    expect(api.list).toHaveBeenCalledWith({
      input: { page: 2, pageSize: 20, search: 'nin' },
    })
  })

  test('starts a new search from the first page', async () => {
    const api = stubSubscribersApi()

    api.list.mockReturnValue(
      createSubscribersAnswer([createSubscriber('nina')], 41),
    )

    const { router } = renderPanel('/subscribers?page=3')

    await findSubscriberRow('nina@')

    fireEvent.change(getSearch(), { target: { value: ' nin ' } })

    await waitFor(() =>
      expect(router.state.location.search).toBe('?search=nin'),
    )

    expect(api.list).toHaveBeenLastCalledWith({
      input: { page: 1, pageSize: 20, search: 'nin' },
    })
  })

  test('says that there are no subscribers yet', async () => {
    const api = stubSubscribersApi()

    api.list.mockReturnValue(createSubscribersAnswer([]))

    renderPanel('/subscribers')

    expect(await screen.findByText('No subscribers yet')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()
  })

  test('offers to clear a search that finds nothing', async () => {
    const api = stubSubscribersApi()

    api.list.mockReturnValue(createSubscribersAnswer([]))

    const { router } = renderPanel('/subscribers?search=nobody')

    expect(await screen.findByText('Nothing found')).toBeDefined()

    api.list.mockReturnValue(createSubscribersAnswer())
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))

    await findSubscriberRow('nina@')

    expect(router.state.location.search).toBe('')
    expect(getSearch().value).toBe('')
    expect(document.activeElement).toBe(getSearch())
  })

  test('says that it failed and asks again', async () => {
    const api = stubSubscribersApi()

    api.list.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/subscribers')

    const retry = await screen.findByRole('button', { name: 'Try again' })

    api.list.mockReturnValue(createSubscribersAnswer())
    fireEvent.click(retry)

    expect(await findSubscriberRow('nina@')).toBeDefined()
    expect(getSubscriberRows()).toHaveLength(2)
  })

  test('goes to the last page from one past it', async () => {
    const api = stubSubscribersApi()

    api.list.mockReturnValue(createSubscribersAnswer([], 21))

    const { router } = renderPanel('/subscribers?page=9')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })
})
