import { afterEach, describe, expect, test } from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import {
  COURIER_ORDER,
  LOGGED_IN,
  PAYMENT_LINK_ANSWER,
  PICKUP_ORDER,
  UNPAID_ORDER,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createRefusal,
  createSessionWrapper,
  mockLeaveShop,
  mockPathname,
} from '@/tests/utils'

mockPathname()
const leaveShop = mockLeaveShop()

const { AccountOrderScreen } = await import('./account-order-screen')

async function renderScreen(answer: ApiAnswer, api = createApiClient()) {
  api.answer.mockReturnValueOnce(answer)
  const params = Promise.resolve({ id: 'order-11' })

  await act(async () => {
    render(<AccountOrderScreen params={params} />, {
      wrapper: createSessionWrapper(LOGGED_IN, api),
    })
  })

  return api
}

function renderOrder(order: unknown) {
  return renderScreen({ data: { myOrder: order } })
}

function getRow(name: string) {
  return screen.getByRole('row', { name: new RegExp(`^${name}`) }).textContent
}

function getRecipient() {
  const recipient = screen.getByRole('region', { name: 'Recipient' })

  return within(recipient)
}

describe('AccountOrderScreen', () => {
  afterEach(cleanup)

  test('shows the number, date, status and the way back', async () => {
    const { request } = await renderOrder(PICKUP_ORDER)

    const heading = await screen.findByRole('heading', { level: 3 })
    const back = screen.getByRole('link', { name: 'Back to orders' })

    expect(heading.textContent).toBe('Order #10011')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Order history',
    )
    expect(screen.getByText(/^Placed on/).textContent).toBe(
      'Placed on December 26, 2026 Order status: Processing',
    )
    expect(back.getAttribute('href')).toBe('/account/orders')
    expect(request).toHaveBeenCalledWith({ id: 'order-11' }, undefined)
  })

  test('shows the lines and sums of a pickup with its shop', async () => {
    await renderOrder(PICKUP_ORDER)

    const product = await screen.findByRole('link', { name: 'Runner' })

    expect(product.getAttribute('href')).toBe('/products/runner-2')
    expect(getRow('Runner')).toBe('Runner ×2 Color: Black Size: 41$158')
    expect(getRow('Subtotal')).toBe('Subtotal:$168')
    expect(getRow('Discount')).toBe('Discount:−$10')
    expect(getRow('Promo code')).toBe('Promo code WINTER:−$5')
    expect(getRow('Delivery:')).toBe('Delivery:Free')
    expect(getRow('Delivery method')).toBe(
      'Delivery method:Pickup (Swoosh Harbor)',
    )
    expect(getRow('Payment method')).toBe('Payment method:In cash on receipt')
    expect(screen.queryByRole('row', { name: /^Payment status/ })).toBeNull()
    expect(getRow('Total:')).toBe('Total:$153')
    expect(getRecipient().getByText('Jane Doe')).toBeDefined()
    expect(
      getRecipient().getByText('Swoosh Harbor, 1 Harbor Street'),
    ).toBeDefined()
    expect(getRecipient().getByText('12025550123')).toBeDefined()
    expect(getRecipient().getByText('jane@example.com')).toBeDefined()
    expect(getRecipient().queryByText('Comment')).toBeNull()
  })

  test('shows the address, payment state and comment of a courier', async () => {
    await renderOrder(COURIER_ORDER)

    await screen.findByRole('table')

    expect(getRow('Delivery:')).toBe('Delivery:$9')
    expect(getRow('Delivery method')).toBe('Delivery method:Courier')
    expect(getRow('Payment status')).toBe('Payment status:Paid')
    expect(screen.queryByRole('row', { name: /^Discount/ })).toBeNull()
    expect(screen.queryByRole('row', { name: /^Promo code/ })).toBeNull()
    expect(
      getRecipient().getByText(
        'Oak Street, 12, flat 4, Springfield, North, 55501',
      ),
    ).toBeDefined()
    expect(getRecipient().getByText('Call before the delivery.')).toBeDefined()
  })

  test.each([
    ['pickup', PICKUP_ORDER, 'Ready for pickup'],
    ['courier', COURIER_ORDER, 'Sent'],
  ])('says where a sent %s order is', async (_case, order, label) => {
    await renderOrder({ ...order, status: 'SENT' })

    const placed = await screen.findByText(/^Placed on/)

    expect(placed.textContent).toContain(`Order status: ${label}`)
  })

  test('gives the hours of the shop of a pickup', async () => {
    await renderOrder(PICKUP_ORDER)

    await screen.findByRole('table')

    expect(getRecipient().getByText('Daily from 10 AM to 6 PM')).toBeDefined()
  })

  test('gives no hours of a shop that is gone', async () => {
    const shop = { ...PICKUP_ORDER.shop, openingHours: null }

    await renderOrder({ ...PICKUP_ORDER, shop })

    await screen.findByRole('table')

    expect(
      getRecipient().getByText('Swoosh Harbor, 1 Harbor Street'),
    ).toBeDefined()
    expect(getRecipient().queryByText(/^Daily/)).toBeNull()
  })

  test('tells why the order was canceled', async () => {
    await renderOrder({
      ...PICKUP_ORDER,
      status: 'CANCELLED',
      cancellationReason: 'The white pair has run out.',
    })

    const reason = await screen.findByText(/^Reason:/)

    expect(reason.textContent).toBe('Reason: The white pair has run out.')
  })

  test('shows no reason when a canceled order has none', async () => {
    await renderOrder({ ...PICKUP_ORDER, status: 'CANCELLED' })

    await screen.findByRole('table')

    expect(screen.queryByText(/^Reason/)).toBeNull()
  })

  test('pays an order of the account by its id', async () => {
    const api = await renderOrder(UNPAID_ORDER)
    api.answer.mockReturnValueOnce(PAYMENT_LINK_ANSWER)

    fireEvent.click(await screen.findByRole('button', { name: 'Pay now' }))

    await waitFor(() => expect(leaveShop).toHaveBeenCalled())

    expect(api.request.mock.calls[1]).toEqual([
      { input: { orderId: 'order-11' } },
      undefined,
    ])
  })

  test('does not link a product that is no longer sold', async () => {
    await renderOrder(COURIER_ORDER)

    await screen.findByRole('table')

    expect(getRow('Walker')).toBe('Walker ×1 Color: White Size: 39.5$90')
    expect(screen.queryByRole('link', { name: 'Walker' })).toBeNull()
  })

  test('reads the status again each time the order is opened', async () => {
    const api = await renderOrder(PICKUP_ORDER)

    await screen.findByText('Processing')
    cleanup()

    const completedOrder = { ...PICKUP_ORDER, status: 'COMPLETED' }
    await renderScreen({ data: { myOrder: completedOrder } }, api)

    expect(await screen.findByText('Completed')).toBeDefined()
  })

  test.each([
    ['someone else’s or unknown', createRefusal('NOT_FOUND')],
    ['malformed', createRefusal('BAD_REQUEST')],
  ])('says that the order of a %s id is not found', async (_case, refusal) => {
    await renderScreen(refusal)

    const link = await screen.findByRole('link', { name: 'Go to the catalog' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(
      screen.getByRole('heading', { level: 3, name: 'Order not found' }),
    ).toBeDefined()
  })

  test.each([
    ['unreachable', new TypeError('Failed to fetch')],
    ['refusing for too many tries', createRefusal('TOO_MANY_REQUESTS')],
  ])('tries again when the API is %s', async (_case, failure) => {
    const { answer } = await renderScreen(failure)
    const retry = await screen.findByRole('button', { name: 'Try again' })

    answer.mockReturnValueOnce({ data: { myOrder: PICKUP_ORDER } })

    fireEvent.click(retry)

    expect(await screen.findByRole('table')).toBeDefined()
  })
})
