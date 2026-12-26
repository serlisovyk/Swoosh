import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, waitFor } from '@testing-library/react'
import { takePlannedPayment } from '@/features/orders/utils/planned-payment'
import { EMPTY_CART_ANSWER, ORDER_ANSWER } from '@/tests/constants'
import {
  mockNextImage,
  mockRouterReplace,
  mockTurnstile,
  fillOrderForm,
  getInput,
  placeOrder,
  renderForm,
  getSent,
} from '@/tests/utils'

await mockNextImage()
const replace = mockRouterReplace()
mockTurnstile()

const { CheckoutContent } = await import('../checkout-content')

async function renderAcceptedOrder() {
  const page = await renderForm(CheckoutContent)
  page.answer.mockReturnValueOnce(ORDER_ANSWER)
  page.answer.mockReturnValueOnce(EMPTY_CART_ANSWER)

  fillOrderForm()

  return page
}

function readPlacedRequestId() {
  const address = replace.mock.calls[0]?.[0] ?? ''
  const { searchParams } = new URL(address, window.location.origin)

  return searchParams.get('order')
}

describe('CheckoutForm with a payment online', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4100',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    })
  })

  afterEach(() => {
    cleanup()
    replace.mockClear()
    sessionStorage.clear()
    jest.restoreAllMocks()
  })

  test('plans a payment after the order, then leads to its page', async () => {
    const page = await renderAcceptedOrder()

    fireEvent.click(getInput(/^Online by card/))

    placeOrder()

    await waitFor(() => expect(replace).toHaveBeenCalled())

    const requestId = readPlacedRequestId()

    expect(getSent(page)[0]).toMatchObject({
      input: { paymentMethod: 'ONLINE' },
    })
    expect(takePlannedPayment(requestId)).toBe(true)
    expect(takePlannedPayment(requestId)).toBe(false)
    expect(page.answer.mock.calls).not.toContainEqual(['PayOrder'])
  })

  test('plans no payment for an order paid on receipt', async () => {
    await renderAcceptedOrder()

    placeOrder()

    await waitFor(() => expect(replace).toHaveBeenCalled())

    expect(sessionStorage.length).toBe(0)
  })
})
