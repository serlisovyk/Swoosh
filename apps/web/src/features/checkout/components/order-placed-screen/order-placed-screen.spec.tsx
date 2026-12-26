import { afterEach, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { planPayment } from '@/features/orders/utils/planned-payment'
import type { Session } from '@/shared/session/types'
import {
  GUEST,
  LOGGED_IN,
  PAYMENT_LINK_ANSWER,
  PAYMENT_URL,
  PLACED_ORDER,
  REQUEST_ID,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createRefusal,
  createSessionWrapper,
  mockLeaveShop,
  mockRouterReplace,
} from '@/tests/utils'

mockRouterReplace()
const leaveShop = mockLeaveShop()

const { OrderPlacedScreen } = await import('./order-placed-screen')

const ORDER_ANSWER = { data: { orderByRequest: PLACED_ORDER } }

const UNPAID_ANSWER = {
  data: {
    orderByRequest: {
      ...PLACED_ORDER,
      paymentMethod: 'ONLINE',
      paymentStatus: 'UNPAID',
    },
  },
}

function renderPage(
  answer: ApiAnswer,
  search = `?order=${REQUEST_ID}`,
  session: Session = GUEST,
) {
  window.history.replaceState(null, '', `/checkout/success${search}`)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(answer)

  render(<OrderPlacedScreen />, {
    wrapper: createSessionWrapper(session, api),
  })

  return api
}

function getRow(name: string) {
  return screen.getByRole('row', { name: new RegExp(`^${name}`) }).textContent
}

describe('OrderPlacedScreen', () => {
  afterEach(() => {
    cleanup()
    sessionStorage.clear()
    leaveShop.mockClear()
  })

  test('shows the order of the request in the address', async () => {
    const { request } = renderPage(ORDER_ANSWER)

    await screen.findByRole('heading', { level: 1, name: 'Order placed' })

    expect(request).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledWith(
      { input: { requestId: REQUEST_ID } },
      undefined,
    )
    expect(screen.getByText('#10001')).toBeTruthy()
    expect(screen.getByText('December 26, 2026')).toBeTruthy()
    expect(getRow('Runner')).toBe('Runner ×2 Color: Black Size: 41$158')
    expect(getRow('Subtotal')).toBe('Subtotal:$168')
    expect(getRow('Discount')).toBe('Discount:−$10')
    expect(getRow('Promo code')).toBe('Promo code WINTER:−$5')
    expect(getRow('Delivery:')).toBe('Delivery:Free')
    expect(getRow('Delivery method')).toBe(
      'Delivery method:Pickup (Swoosh Harbor)',
    )
    expect(getRow('Payment method')).toBe('Payment method:In cash on receipt')
    expect(getRow('Total:')).toBe('Total:$153')
    expect(screen.getByText(/details of your order by email/)).toBeTruthy()
    expect(screen.getByText(/If you asked for an account/)).toBeTruthy()
  })

  test('goes on to the payment of a planned order only once', async () => {
    planPayment(REQUEST_ID)

    const first = renderPage(UNPAID_ANSWER)
    first.answer.mockReturnValueOnce(PAYMENT_LINK_ANSWER)

    await waitFor(() => expect(leaveShop).toHaveBeenCalledWith(PAYMENT_URL))

    expect(first.request.mock.calls[1]).toEqual([
      { input: { requestId: REQUEST_ID } },
      undefined,
    ])

    cleanup()

    const second = renderPage(UNPAID_ANSWER)

    await screen.findByRole('button', { name: 'Pay now' })

    expect(second.request).toHaveBeenCalledTimes(1)
    expect(leaveShop).toHaveBeenCalledTimes(1)
  })

  test('stays on the order when the payment can not start', async () => {
    planPayment(REQUEST_ID)

    const { answer } = renderPage(UNPAID_ANSWER)
    answer.mockReturnValueOnce(createRefusal('INTERNAL'))

    const failure = await screen.findByRole('alert')

    expect(failure.textContent).toBe('Something went wrong. Try again.')
    expect(screen.getByRole('button', { name: 'Pay now' })).toBeDefined()
    expect(getRow('Payment status')).toBe('Payment status:Not paid')
    expect(leaveShop).not.toHaveBeenCalled()
  })

  test('says nothing of a new account to a signed-in buyer', async () => {
    renderPage(ORDER_ANSWER, undefined, LOGGED_IN)

    await screen.findByRole('table')

    expect(screen.queryByText(/If you asked for an account/)).toBeNull()
  })

  test('leaves out the sums that the order does not have', async () => {
    const plain = {
      ...PLACED_ORDER,
      discount: 0,
      promoCode: null,
      promoDiscount: 0,
    }

    renderPage({ data: { orderByRequest: plain } })

    await screen.findByRole('table')

    expect(screen.queryByRole('row', { name: /^Discount/ })).toBeNull()
    expect(screen.queryByRole('row', { name: /^Promo code/ })).toBeNull()
  })

  test.each([
    ['unknown', createRefusal('NOT_FOUND')],
    ['wrong', createRefusal('VALIDATION_FAILED', { requestId: 'INVALID' })],
  ])('says that an order of an %s id is not found', async (_case, refusal) => {
    renderPage(refusal)

    const link = await screen.findByRole('link', { name: 'Go to the catalog' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Order not found' }),
    ).toBeTruthy()
  })

  test('asks for nothing without an id', () => {
    const { request } = renderPage(ORDER_ANSWER, '')

    expect(
      screen.getByRole('heading', { name: 'Order not found' }),
    ).toBeTruthy()
    expect(request).not.toHaveBeenCalled()
  })

  test('shows a text and tries again when the API is unreachable', async () => {
    const { answer } = renderPage(new TypeError('Failed to fetch'))

    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(screen.getByRole('alert').textContent).toBe(
      'The shop cannot be reached. Check the connection and retry.',
    )

    answer.mockReturnValueOnce(ORDER_ANSWER)

    fireEvent.click(retry)

    expect(await screen.findByRole('table')).toBeTruthy()
  })
})
