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
  within,
} from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '@/tests/types'
import {
  createNoMatchAnswer,
  createRefusal,
  createSearchAnswer,
  installDialogStubs,
  installPopoverStubs,
  openSearch,
  renderPanel,
  stubSearchApi,
  typeSearch,
} from '@/tests/utils'

function getWindow() {
  return screen.getByRole('dialog', { name: 'Search' })
}

function findOption(name: RegExp) {
  return screen.findByRole('option', { name })
}

function getResults() {
  return within(screen.getByRole('listbox', { name: 'Results' }))
}

function readStatus() {
  return within(getWindow()).getAllByRole('status')[0]?.textContent
}

function getGroupNames() {
  return getResults()
    .getAllByRole('group')
    .map((group) => group.getAttribute('aria-labelledby'))
    .map((id) => document.getElementById(id ?? '')?.textContent)
}

async function search(text: string) {
  const field = await openSearch()

  typeSearch(field, text)

  return field
}

describe('SearchWindow', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test('asks once after a pause and nothing for a single letter', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubSearchApi()

    renderPanel('/orders')

    const field = await search(' a ')
    await act(() => jest.advanceTimersByTimeAsync(1000))

    expect(api.search).not.toHaveBeenCalled()

    typeSearch(field, 'an')
    typeSearch(field, ' anna ')
    await findOption(/Order 10214/)

    expect(api.search.mock.calls).toEqual([[{ text: 'anna' }]])
  })

  test('shows the found records in groups with what they are', async () => {
    stubSearchApi()

    renderPanel('/orders')

    await search('anna')

    const order = await findOption(/Order 10214/)

    expect(order.textContent).toMatch(
      /^Order 10214Anna Smith · Processing · \$139 · Dec 27, 2026, 10:42\sAM$/,
    )
    expect(order.getAttribute('href')).toBe('/orders/order-10214')
    expect(getGroupNames()).toEqual([
      'Orders',
      'Custom orders',
      'Messages',
      'Products',
    ])

    const options = getResults().getAllByRole('option')

    expect(options.map((option) => option.getAttribute('href'))).toEqual([
      '/orders/order-10214',
      '/leads/custom-orders/request-1',
      '/leads/messages/request-2',
      '/products/product-meadow',
    ])
    expect(options[1]?.textContent).toMatch(
      /^Jane DoeNew · jane@example\.com · Dec 27, 2026/,
    )
    expect(options[3]?.textContent).toBe('Meadow RunnerOn sale · $90 · Running')
    expect(readStatus()).toBe('4 results')
  })

  test('leads to the list of a section that has more', async () => {
    const api = stubSearchApi()

    api.search.mockReturnValue(
      createSearchAnswer({
        totals: {
          orders: 37,
          individualOrders: 12,
          contactRequests: 8,
          products: 9,
        },
      }),
    )

    renderPanel('/orders')

    await search('a b')

    const links = await screen.findAllByRole('option', { name: /^All \d/ })

    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['All 37 orders', '/orders?search=a+b'],
      ['All 12 custom orders', '/leads/custom-orders?search=a+b'],
      ['All 8 messages', '/leads/messages?search=a+b'],
      ['All 9 products', '/products?search=a+b'],
    ])
    expect(readStatus()).toBe('4 results')
  })

  test('has no products for a manager', async () => {
    const api = stubSearchApi(UserRole.MANAGER)

    api.search.mockReturnValue(createSearchAnswer({ products: null }))

    renderPanel('/orders')

    const field = await search('anna')
    await findOption(/Order 10214/)

    expect(field.getAttribute('placeholder')).toBe(
      'Order number, name, email or phone',
    )
    expect(getGroupNames()).toEqual(['Orders', 'Custom orders', 'Messages'])
  })

  test('opens a pressed result and closes', async () => {
    stubSearchApi()

    const { router } = renderPanel('/orders')

    await search('anna')
    const product = await findOption(/Meadow Runner/)

    fireEvent.click(product)

    expect(router.state.location.pathname).toBe('/products/product-meadow')
    expect(screen.queryByRole('dialog', { name: 'Search' })).toBeNull()
  })

  test.each(['ctrlKey', 'metaKey', 'shiftKey'])(
    'stays open for a press with %s, which opens elsewhere',
    async (key) => {
      stubSearchApi()

      const { router } = renderPanel('/orders')

      await search('anna')

      fireEvent.click(await findOption(/Meadow Runner/), { [key]: true })

      expect(router.state.location.pathname).toBe('/orders')
      expect(getWindow()).toBeDefined()
    },
  )

  test('starts empty when it is opened again', async () => {
    stubSearchApi()

    renderPanel('/orders')

    await search('anna')
    await findOption(/Order 10214/)

    fireEvent.click(within(getWindow()).getByRole('button', { name: 'Close' }))

    const field = await openSearch()

    expect(field.value).toBe('')
    expect(screen.queryByRole('listbox', { name: 'Results' })).toBeNull()
  })

  test('never shows the answer to an older text', async () => {
    const api = stubSearchApi()
    const answers = new Map<string, (answer: ApiAnswer) => void>()

    api.search.mockImplementation((variables) => {
      return new Promise((resolve) => {
        answers.set(JSON.stringify(variables), resolve)
      })
    })

    renderPanel('/orders')

    const field = await search('old')
    await waitFor(() => expect(answers.size).toBe(1))

    typeSearch(field, 'new')
    await waitFor(() => expect(answers.size).toBe(2))

    expect(readStatus()).toBe('Searching…')

    await act(async () =>
      answers.get('{"text":"new"}')?.(createNoMatchAnswer()),
    )
    await act(async () => answers.get('{"text":"old"}')?.(createSearchAnswer()))

    expect(readStatus()).toBe('Nothing found for “new”.')
    expect(screen.queryByRole('listbox', { name: 'Results' })).toBeNull()
  })

  test('says that it failed and asks again', async () => {
    const api = stubSearchApi()

    api.search.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/orders')

    const field = await search('anna')
    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(within(getWindow()).getAllByRole('alert')[0]?.textContent).toBe(
      'Too many requests. Try again a little later.',
    )

    api.search.mockReturnValue(createSearchAnswer())
    fireEvent.click(retry)

    expect(await findOption(/Order 10214/)).toBeDefined()
    expect(document.activeElement).toBe(field)
  })
})
