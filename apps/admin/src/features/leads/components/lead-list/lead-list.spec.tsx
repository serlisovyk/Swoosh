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
import { API_FAILURE_CODE } from '@swoosh/shared'
import type { ApiAnswer } from '@/tests/types'
import {
  createCustomOrder,
  createLeadsAnswer,
  createMessage,
  createRefusal,
  findRow,
  installPopoverStubs,
  renderPanel,
  stubLeadsApi,
} from '@/tests/utils'

function getTab(navigation: string, name: RegExp) {
  return within(screen.getByRole('navigation', { name: navigation })).getByRole(
    'link',
    { name },
  )
}

describe('LeadList', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('opens the custom orders from the menu address', async () => {
    const api = stubLeadsApi()

    const { router } = renderPanel('/leads')

    const row = await findRow('Jane Doe')

    expect(router.state.location.pathname).toBe('/leads/custom-orders')
    expect(api.leads).toHaveBeenCalledWith({ input: { page: 1, pageSize: 20 } })
    expect(
      within(row).getByRole('link', { name: 'Jane Doe' }).getAttribute('href'),
    ).toBe('/leads/custom-orders/request-1')
    expect(row.textContent).toContain('jane@example.com')
    expect(row.textContent).toContain('5550100')
    expect(row.textContent).toContain('A pair in size 47, please.')
    expect(row.textContent).toContain('New')
    expect(row.textContent).toMatch(/Dec 27, 2026, 10:42\sAM/)
    expect(
      screen
        .getByRole('searchbox', { name: 'Search' })
        .getAttribute('placeholder'),
    ).toBe('Name, email or phone')
  })

  test('shows the messages on their own address', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(
      createLeadsAnswer({ items: [createMessage({ name: 'John Roe' })] }),
    )

    renderPanel('/leads/messages')

    const row = await findRow('John Roe')

    expect(api.getOperationNames()).toContain('Messages')
    expect(
      within(row).getByRole('link', { name: 'John Roe' }).getAttribute('href'),
    ).toBe('/leads/messages/request-2')
    expect(
      getTab('Kind of request', /Messages/).getAttribute('aria-current'),
    ).toBe('page')
    expect(
      screen
        .getByRole('searchbox', { name: 'Search' })
        .getAttribute('placeholder'),
    ).toBe('Name or email')
  })

  test('says when a custom order has no message', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(
      createLeadsAnswer({ items: [createCustomOrder({ message: null })] }),
    )

    renderPanel('/leads/custom-orders')

    expect((await findRow('Jane Doe')).textContent).toContain('No message')
  })

  test('counts every status, and all of them without spam', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(
      createLeadsAnswer({ counts: { NEW: 2, CONTACTED: 1, SPAM: 4 } }),
    )

    renderPanel('/leads/custom-orders')

    await findRow('Jane Doe')

    expect(getTab('Status', /^All/).textContent).toBe('All 3')
    expect(getTab('Status', /^Spam/).textContent).toBe('Spam 4')
    expect(getTab('Status', /^In progress/).textContent).toBe('In progress 0')
  })

  test('takes the status, the search and the page from the address', async () => {
    const api = stubLeadsApi()

    renderPanel(
      '/leads/custom-orders?status=in-progress&search=%20jane%20&page=2',
    )

    await waitFor(() =>
      expect(api.leads).toHaveBeenCalledWith({
        input: {
          page: 2,
          pageSize: 20,
          status: 'IN_PROGRESS',
          search: 'jane',
        },
      }),
    )
  })

  test('starts a change of kind from a clean list', async () => {
    const api = stubLeadsApi()

    const { router } = renderPanel('/leads/custom-orders?search=jane')

    await findRow('Jane Doe')
    api.leads.mockReturnValue(Promise.withResolvers<ApiAnswer>().promise)
    const tab = getTab('Kind of request', /Messages/)

    tab.focus()
    fireEvent.click(tab)

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/leads/messages'),
    )

    expect(router.state.location.search).toBe('')
    expect(
      screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' }).value,
    ).toBe('')
    expect(screen.queryByRole('link', { name: 'Jane Doe' })).toBeNull()
    expect(document.activeElement).toBe(getTab('Kind of request', /Messages/))
  })

  test.each([
    ['/leads/custom-orders', 'No custom orders yet'],
    ['/leads/messages', 'No messages yet'],
  ])('says at %s that there is nothing yet', async (address, text) => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(createLeadsAnswer({ items: [] }))

    renderPanel(address)

    expect(await screen.findByText(text)).toBeDefined()
  })

  test('clears a search that finds nothing', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(createLeadsAnswer({ items: [] }))

    const { router } = renderPanel('/leads/messages?search=nobody')

    await screen.findByText('No messages match')
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))

    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  test('offers nothing to clear on an empty status', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(
      createLeadsAnswer({ items: [], counts: { NEW: 1 } }),
    )

    renderPanel('/leads/custom-orders?status=spam')

    await screen.findByText('No custom orders match')

    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()
  })

  test('retries a list that failed', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValueOnce(createRefusal(API_FAILURE_CODE.INTERNAL))

    renderPanel('/leads/custom-orders')

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findRow('Jane Doe')).toBeDefined()
  })

  test('shows the last page in place of one after it', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(createLeadsAnswer({ total: 21 }))

    const { router } = renderPanel('/leads/custom-orders?page=5')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })

  test('marks "Leads" in the menu', async () => {
    const api = stubLeadsApi()
    api.leads.mockReturnValue(createLeadsAnswer({ items: [createMessage()] }))

    renderPanel('/leads/messages')

    await findRow('Jane Doe')

    const [link] = screen.getAllByRole('link', { name: 'Leads' })

    expect(link?.getAttribute('aria-current')).toBe('page')
  })
})
