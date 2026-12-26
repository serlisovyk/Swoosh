import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import {
  CART_ANSWER,
  EMPTY_CART_ANSWER,
  GUEST,
  LOADING,
  LOGGED_IN,
  UNAVAILABLE,
  ORDER_ANSWER,
} from '@/tests/constants'
import {
  mockNextImage,
  mockRouterReplace,
  mockTurnstile,
  createRefusal,
  fillOrderForm,
  getInput,
  placeOrder,
  renderCheckout,
  renderForm,
  getSent,
} from '@/tests/utils'

await mockNextImage()
const replace = mockRouterReplace()
mockTurnstile()

const { CheckoutContent } = await import('./checkout-content')

function press(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('CheckoutContent', () => {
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
    jest.restoreAllMocks()
  })

  test('gives a guest an empty form with a way to sign in', async () => {
    await renderForm(CheckoutContent)

    const signIn = screen.getByRole('link', { name: 'Sign in' })

    const shop = screen.getByRole<HTMLInputElement>('radio', {
      name: /Swoosh Harbor, 1 Harbor Road. Daily from 9 AM to 8 PM/,
    })

    expect(signIn.getAttribute('href')).toBe('/sign-in?returnTo=%2Fcheckout')
    expect(getInput(/^First name/).value).toBe('')
    expect(
      screen.getByRole('checkbox', { name: 'Create an account' }),
    ).toBeTruthy()
    expect(screen.queryByLabelText(/^Password/)).toBeNull()
    expect(shop.checked).toBe(true)
    expect(getInput(/^By card on receipt/).checked).toBe(true)
    expect(screen.getByText('Free')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Runner' })).toBeTruthy()
  })

  test('fills the form of a buyer from the account', async () => {
    await renderForm(CheckoutContent, LOGGED_IN)

    expect(getInput(/^First name/).value).toBe('Jane')
    expect(getInput(/^Last name/).value).toBe('Doe')
    expect(getInput(/^Email/).value).toBe('jane@example.com')
    expect(getInput(/^Phone/).value).toBe('12025550123')
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull()
    expect(
      screen.queryByRole('checkbox', { name: 'Create an account' }),
    ).toBeNull()
  })

  test('shows no field before the session is known', async () => {
    await renderCheckout(CheckoutContent, LOADING)

    await screen.findByRole('region', { name: 'Loading' })

    expect(screen.queryByRole('textbox')).toBeNull()
  })

  test('starts a new order when the page is opened again', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValueOnce(ORDER_ANSWER)
    page.answer.mockReturnValueOnce(CART_ANSWER)

    fillOrderForm()
    placeOrder()
    await waitFor(() => expect(replace).toHaveBeenCalled())

    page.leaveAndReturn()

    page.answer.mockReturnValueOnce(createRefusal('INTERNAL'))

    await screen.findByRole('form', { name: 'Order' })
    fillOrderForm()
    placeOrder()
    await screen.findByRole('alert')

    const [first, second] = getSent(page)

    expect(second).not.toEqual(first)
  })

  test('sends no order on Enter in a quantity', async () => {
    await renderForm(CheckoutContent)

    const quantity = screen.getByRole('textbox', {
      name: 'Quantity of Runner, size 41',
    })

    const isAllowed = fireEvent.keyDown(quantity, { key: 'Enter' })

    expect(isAllowed).toBe(false)
  })

  test('opens the field of a promo code', async () => {
    await renderForm(CheckoutContent)

    press('Click here to enter it')

    expect(screen.getByRole('form', { name: 'Promo code' })).toBeTruthy()
  })

  test('shows a text and tries again when the session is unknown', async () => {
    const retrySession = jest.fn(() => Promise.resolve())

    await renderCheckout(CheckoutContent, {
      ...UNAVAILABLE,
      retry: retrySession,
    })

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(screen.getByRole('alert').textContent).toBe(
      'The shop cannot be reached.',
    )
    expect(retrySession).toHaveBeenCalled()
  })

  test('leads from an empty cart to the cart', async () => {
    await renderCheckout(CheckoutContent, GUEST, EMPTY_CART_ANSWER)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/cart'))
  })

  test('shows a text and tries again when the cart is unreachable', async () => {
    const page = await renderCheckout(
      CheckoutContent,
      GUEST,
      new TypeError('Failed to fetch'),
    )

    const retry = await screen.findByRole('button', { name: 'Try again' })
    page.answer.mockReturnValueOnce(CART_ANSWER)

    fireEvent.click(retry)

    expect(await screen.findByRole('form', { name: 'Order' })).toBeTruthy()
  })
})
