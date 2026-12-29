import { afterEach, beforeEach, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import type { Session } from '@/shared/session/types'
import { JANE, LISTED_ORDER, LOGGED_IN } from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createSessionWrapper,
  mockRouterReplace,
} from '@/tests/utils'

const replace = mockRouterReplace()

const { OrderHistoryScreen } = await import('./order-history-screen')

const UNCONFIRMED: Session = {
  ...LOGGED_IN,
  user: { ...JANE, emailConfirmedAt: null },
}

const CANCELLED_ORDER = {
  ...LISTED_ORDER,
  id: 'order-10',
  number: 10010,
  status: 'CANCELLED',
  total: 7950,
}

function makePage(items: unknown[], total = items.length): ApiAnswer {
  return { data: { myOrders: { __typename: 'OrdersPage', total, items } } }
}

function renderScreen(
  answer: ApiAnswer,
  session: Session = LOGGED_IN,
  api = createApiClient(),
) {
  api.answer.mockReturnValueOnce(answer)

  render(<OrderHistoryScreen />, {
    wrapper: createSessionWrapper(session, api),
  })

  return api
}

function getRows() {
  return screen
    .queryAllByRole('listitem')
    .filter((item) =>
      within(item).queryByRole('link', { name: /^View order #/ }),
    )
}

describe('OrderHistoryScreen', () => {
  beforeEach(() => {
    replace.mockClear()
    window.history.replaceState(null, '', '/account/orders')
  })

  afterEach(cleanup)

  test('shows blank boxes while the orders are read', () => {
    renderScreen(makePage([LISTED_ORDER]))

    const heading = screen.getByRole('heading', { level: 2 })

    expect(heading.textContent).toBe('Order history')
    expect(screen.getByRole('region', { name: 'Loading' })).toBeDefined()
  })

  test('shows the number, date, status, total and page of each order', async () => {
    const { request } = renderScreen(makePage([LISTED_ORDER, CANCELLED_ORDER]))

    await waitFor(() => expect(getRows()).toHaveLength(2))

    expect(getRows().map((row) => row.textContent)).toEqual([
      'Number#10011DateDecember 26, 2026StatusProcessingTotal$153View order',
      'Number#10010DateDecember 26, 2026StatusCancelledTotal$79.50View order',
    ])
    expect(
      screen
        .getByRole('link', { name: 'View order #10011' })
        .getAttribute('href'),
    ).toBe('/account/orders/order-11')
    expect(request).toHaveBeenCalledWith(
      { input: { page: 1, pageSize: 10 } },
      undefined,
    )
    expect(screen.queryByText(/without signing in/)).toBeNull()
  })

  test('says where a sent order is by the way of delivery', async () => {
    const sentOrder = { ...LISTED_ORDER, status: 'SENT' }
    const courierOrder = {
      ...sentOrder,
      id: 'order-12',
      number: 10012,
      deliveryMethod: 'COURIER',
    }

    renderScreen(makePage([sentOrder, courierOrder]))

    await waitFor(() => expect(getRows()).toHaveLength(2))

    const [pickupRow, courierRow] = getRows()

    expect(pickupRow?.textContent).toContain('StatusReady for pickupTotal')
    expect(courierRow?.textContent).toContain('StatusSentTotal')
  })

  test('reads the page of the address and links the others', async () => {
    window.history.replaceState(null, '', '/account/orders?page=2')

    const { request } = renderScreen(makePage([LISTED_ORDER], 21))

    const link = await screen.findByRole('link', { name: 'Page 3' })

    expect(link.getAttribute('href')).toBe('/account/orders?page=3')
    expect(request).toHaveBeenCalledWith(
      { input: { page: 2, pageSize: 10 } },
      undefined,
    )
    expect(replace).not.toHaveBeenCalled()
  })

  test('goes to the last page from one past it', async () => {
    window.history.replaceState(null, '', '/account/orders?page=9')

    renderScreen(makePage([], 11))

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/account/orders?page=2'),
    )
  })

  test('says that there are no orders and leads to the catalog', async () => {
    renderScreen(makePage([]))

    const link = await screen.findByRole('link', { name: 'Go to the catalog' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(
      screen.getByRole('heading', { level: 3, name: 'No orders yet' }),
    ).toBeDefined()
  })

  test('tells an unconfirmed person where the other orders are', async () => {
    renderScreen(makePage([]), UNCONFIRMED)

    await screen.findByRole('link', { name: 'Go to the catalog' })

    expect(
      screen.getByText(
        'Orders placed without signing in appear here after your email is confirmed.',
      ),
    ).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Send the letter again' }),
    ).toBeDefined()
  })

  test('reads the orders again each time the list is opened', async () => {
    const api = renderScreen(makePage([CANCELLED_ORDER]))

    await waitFor(() => expect(getRows()).toHaveLength(1))
    cleanup()

    renderScreen(makePage([LISTED_ORDER, CANCELLED_ORDER]), LOGGED_IN, api)

    await waitFor(() => expect(getRows()).toHaveLength(2))
  })

  test('shows a text and tries again when the API is unreachable', async () => {
    const api = renderScreen(new TypeError('Failed to fetch'))
    const retry = await screen.findByRole('button', { name: 'Try again' })

    api.answer.mockReturnValueOnce(makePage([LISTED_ORDER]))

    fireEvent.click(retry)

    await waitFor(() => expect(getRows()).toHaveLength(1))
  })
})
