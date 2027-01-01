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
  createCustomerOrder,
  createCustomerOrdersAnswer,
  createRefusal,
  findRow,
  installPopoverStubs,
  renderPanel,
  stubCustomersApi,
} from '@/tests/utils'

function getSection() {
  return within(screen.getByRole('region', { name: 'Orders' }))
}

function getRows() {
  return getSection().getAllByRole('row').slice(1)
}

async function findOrder(number: string) {
  return within(await screen.findByRole('row', { name: new RegExp(number) }))
}

function createManyOrders() {
  return createCustomerOrdersAnswer([createCustomerOrder()], 41)
}

describe('CustomerOrders', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows what was ordered, as in the list of orders', async () => {
    const api = stubCustomersApi()

    renderPanel('/customers/anna')

    const order = await findOrder('10214')
    const headers = getSection().getAllByRole('columnheader')

    expect(headers.map((header) => header.textContent)).toEqual([
      'Order',
      'Pairs',
      'Delivery',
      'Payment',
      'Status',
      'Total',
    ])
    expect(
      order.getByRole('link', { name: '10214' }).getAttribute('href'),
    ).toBe('/orders/order-10214')
    expect(order.getByText(/^Dec 27, 2026, 10:42\sAM$/)).toBeDefined()
    expect(order.getByText('Harbor Low')).toBeDefined()
    expect(order.getByText('and 1 more')).toBeDefined()
    expect(order.getByText('Courier')).toBeDefined()
    expect(order.getByText('Paid online')).toBeDefined()
    expect(order.getByText('Processing')).toBeDefined()
    expect(order.getByText('$139')).toBeDefined()
    expect(order.queryByRole('img')).toBeNull()
    expect(api.orders).toHaveBeenCalledWith({
      id: 'anna',
      input: { page: 1, pageSize: 20 },
    })
  })

  test('says that there are no orders yet', async () => {
    const api = stubCustomersApi()

    api.orders.mockReturnValue(createCustomerOrdersAnswer([]))

    renderPanel('/customers/anna')

    expect(await screen.findByText('No orders yet')).toBeDefined()
  })

  test('turns the pages and still leads back to the search', async () => {
    const api = stubCustomersApi()

    api.orders.mockReturnValue(createManyOrders())

    const { router } = renderPanel('/customers?search=ann')

    fireEvent.click(
      within(await findRow('Anna Smith')).getByRole('link', {
        name: 'Anna Smith',
      }),
    )

    await findOrder('10214')
    fireEvent.click(screen.getByRole('link', { name: 'Page 2' }))

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
    await waitFor(() =>
      expect(api.orders).toHaveBeenLastCalledWith({
        id: 'anna',
        input: { page: 2, pageSize: 20 },
      }),
    )

    expect(
      screen
        .getByRole('link', { name: 'Back to customers' })
        .getAttribute('href'),
    ).toBe('/customers?search=ann')
  })

  test('goes to the last page from one past it', async () => {
    const api = stubCustomersApi()

    api.orders.mockReturnValue(createCustomerOrdersAnswer([], 21))

    const { router } = renderPanel('/customers/anna?page=9')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })

  test('leads from an order back to the orders, not to the customers', async () => {
    stubCustomersApi()

    const { router } = renderPanel('/customers/anna?page=1')

    fireEvent.click(
      (await findOrder('10214')).getByRole('link', { name: '10214' }),
    )

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/orders/order-10214'),
    )

    expect(router.state.location.state).toBeNull()
  })

  test('keeps the contacts when the orders fail, and asks again', async () => {
    const api = stubCustomersApi()

    api.orders.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/customers/anna')

    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(screen.getByRole('region', { name: 'Contacts' })).toBeDefined()

    api.orders.mockReturnValue(createCustomerOrdersAnswer())
    fireEvent.click(retry)

    await findOrder('10214')

    expect(getRows()).toHaveLength(1)
  })
})
