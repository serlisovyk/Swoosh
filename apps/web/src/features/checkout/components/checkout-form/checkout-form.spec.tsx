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
  CART,
  CHECKOUT_DELIVERY,
  EMPTY_CART_ANSWER,
  ORDER_ANSWER,
  RUNNER_LINE,
} from '@/tests/constants'
import {
  mockNextImage,
  mockRouterReplace,
  mockTurnstile,
  createRefusal,
  fillOrderForm,
  getInput,
  placeOrder,
  typeInto,
  renderForm,
  getSent,
} from '@/tests/utils'

await mockNextImage()
const replace = mockRouterReplace()
const { reset } = mockTurnstile()

const { CheckoutContent } = await import('../checkout-content')

const SUCCESS_ADDRESS = /^\/checkout\/success\?order=[\da-f-]{36}$/

function check(label: RegExp) {
  fireEvent.click(getInput(label))
}

describe('CheckoutForm', () => {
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
    reset.mockClear()
    jest.restoreAllMocks()
  })

  test('sends the order of a guest and leads to it', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValueOnce(ORDER_ANSWER)
    page.answer.mockReturnValueOnce(EMPTY_CART_ANSWER)

    fillOrderForm()

    placeOrder()

    await waitFor(() => expect(replace).toHaveBeenCalled())
    await waitFor(() => expect(page.request).toHaveBeenCalledTimes(3))

    expect(replace.mock.calls).toEqual([
      [expect.stringMatching(SUCCESS_ADDRESS)],
    ])
    expect(page.answer.mock.calls).toEqual([
      ['Cart'],
      ['CreateOrder'],
      ['Cart'],
    ])
    expect(page.request.mock.calls[1]).toEqual([
      {
        input: {
          requestId: expect.any(String),
          expectedTotal: 20800,
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane@example.com',
          phone: '12025550123',
          deliveryMethod: 'PICKUP',
          shopId: 'harbor',
          paymentMethod: 'CARD_ON_RECEIPT',
          comment: null,
        },
      },
      { 'cf-turnstile-token': 'token-1' },
    ])
    expect(screen.queryByRole('form', { name: 'Order' })).toBeNull()
  })

  test('sends the chosen shop, payment, comment and password', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValue(createRefusal('INTERNAL'))

    fillOrderForm()
    check(/^Swoosh Hill/)
    check(/^In cash/)
    typeInto(/^Order comment/, ' Call me ')
    check(/^Create an account/)
    typeInto(/^Password/, 'qwerty1235')

    placeOrder()

    await screen.findByRole('alert')

    expect(getSent(page)[0]).toMatchObject({
      input: {
        shopId: 'hill',
        paymentMethod: 'CASH',
        comment: 'Call me',
        password: 'qwerty1235',
      },
    })
  })

  test('sends no password once the box is unmarked', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValue(createRefusal('INTERNAL'))

    fillOrderForm()
    check(/^Create an account/)
    typeInto(/^Password/, 'qwerty1235')
    check(/^Create an account/)

    placeOrder()

    await screen.findByRole('alert')

    expect(JSON.stringify(getSent(page))).not.toContain('qwerty1235')
  })

  test('says what is wrong with empty fields and sends nothing', async () => {
    const page = await renderForm(CheckoutContent)

    check(/^Create an account/)

    placeOrder()

    await screen.findByText('Enter your first name.')

    expect(screen.getByText('Enter your last name.')).toBeTruthy()
    expect(screen.getByText('Enter your email.')).toBeTruthy()
    expect(screen.getByText('Enter your phone number.')).toBeTruthy()
    expect(screen.getByText('Enter your password.')).toBeTruthy()
    expect(
      screen.getByText(
        'Agree to the processing of your data to place the order.',
      ),
    ).toBeTruthy()

    await waitFor(() =>
      expect(document.activeElement).toBe(getInput(/^First name/)),
    )

    expect(page.answer.mock.calls).toEqual([['Cart']])
  })

  test('refuses too long names and a wrong email', async () => {
    const page = await renderForm(CheckoutContent)

    fillOrderForm()
    typeInto(/^First name/, 'a'.repeat(50))
    typeInto(/^Email/, 'jane')

    placeOrder()

    await screen.findByText('A first name has up to 49 characters.')

    expect(
      screen.getByText('Enter a correct email, such as jane@example.com.'),
    ).toBeTruthy()
    expect(page.answer.mock.calls).toEqual([['Cart']])
  })

  test('keeps what was typed and puts a refused field in focus', async () => {
    const page = await renderForm(CheckoutContent)

    page.answer.mockReturnValueOnce(
      createRefusal('VALIDATION_FAILED', { lastName: 'INVALID' }),
    )

    fillOrderForm()
    check(/^Swoosh Hill/)
    check(/^In cash/)
    typeInto(/^Order comment/, 'Call me')

    placeOrder()

    await screen.findByText('A name cannot contain a web address.')

    await waitFor(() =>
      expect(document.activeElement).toBe(getInput(/^Last name/)),
    )

    expect(getInput(/^First name/).value).toBe(' Jane ')
    expect(getInput(/^Email/).value).toBe('jane@example.com')
    expect(getInput(/^Order comment/).value).toBe('Call me')
    expect(getInput(/^Swoosh Hill/).checked).toBe(true)
    expect(getInput(/^In cash/).checked).toBe(true)
    expect(getInput(/^I agree/).checked).toBe(true)
    expect(reset).toHaveBeenCalled()
  })

  test('says at the shops that a shop is refused', async () => {
    const page = await renderForm(CheckoutContent)

    page.answer.mockReturnValueOnce(
      createRefusal('VALIDATION_FAILED', { shopId: 'INVALID' }),
    )

    fillOrderForm()

    placeOrder()

    const problem = await screen.findByText(
      'This shop cannot be chosen. Choose another one.',
    )

    expect(
      screen.getByRole('radiogroup', { name: 'Shop' }).textContent,
    ).toContain(problem.textContent)
  })

  test.each([
    [{ cart: 'UNAVAILABLE' }, /can no longer be bought as they are/, []],
    [
      { expectedTotal: 'CHANGED' },
      /total of your order has changed/,
      [{ data: { delivery: CHECKOUT_DELIVERY } }],
    ],
  ])('reads the cart again after %j', async (fields, message, afterCart) => {
    const page = await renderForm(CheckoutContent)
    const changedLine = { ...RUNNER_LINE, name: 'Racer' }
    page.answer.mockReturnValueOnce(createRefusal('VALIDATION_FAILED', fields))

    page.answer.mockReturnValueOnce({
      data: { cart: { ...CART, items: [changedLine], total: 9900 } },
    })

    for (const answer of afterCart) page.answer.mockReturnValueOnce(answer)
    page.answer.mockReturnValueOnce(createRefusal('INTERNAL'))

    fillOrderForm()

    placeOrder()

    expect((await screen.findByRole('alert')).textContent).toMatch(message)
    expect(screen.getByRole('link', { name: 'Racer' })).toBeTruthy()
    expect(getInput(/^Email/).value).toBe('jane@example.com')

    placeOrder()

    await waitFor(() => expect(getSent(page)).toHaveLength(2))

    expect(getSent(page)[1]).toMatchObject({
      input: { expectedTotal: 9900 },
    })
  })

  test('leads to the cart when the order finds it empty', async () => {
    const page = await renderForm(CheckoutContent)

    page.answer.mockReturnValueOnce(
      createRefusal('VALIDATION_FAILED', { cart: 'REQUIRED' }),
    )

    page.answer.mockReturnValueOnce(EMPTY_CART_ANSWER)

    fillOrderForm()

    placeOrder()

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/cart'))
  })

  test.each([
    [
      'too many tries',
      createRefusal('TOO_MANY_REQUESTS'),
      'Too many requests. Try again a little later.',
    ],
    [
      'a lost connection',
      new TypeError('Failed to fetch'),
      'The shop cannot be reached. Check the connection and retry.',
    ],
  ])('says about %s', async (_case, answer, text) => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValueOnce(answer)

    fillOrderForm()

    placeOrder()

    expect((await screen.findByRole('alert')).textContent).toBe(text)
  })

  test('tries again with the same id of the request', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))
    page.answer.mockReturnValueOnce(ORDER_ANSWER)
    page.answer.mockReturnValueOnce(EMPTY_CART_ANSWER)

    fillOrderForm()
    placeOrder()
    await screen.findByRole('alert')

    placeOrder()

    await waitFor(() => expect(replace).toHaveBeenCalled())

    const [first, second] = getSent(page)

    expect(second).toEqual(first)
  })

  test('sends once when pressed twice', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValue(new TypeError('Failed to fetch'))
    page.delay.mockReturnValue(20)

    fillOrderForm()

    placeOrder()
    placeOrder()

    await screen.findByRole('alert')

    expect(page.answer.mock.calls).toEqual([['Cart'], ['CreateOrder']])
  })

  test('saves a waiting quantity and orders nothing before a new press', async () => {
    const page = await renderForm(CheckoutContent)

    const changedCart = {
      ...CART,
      items: [{ ...RUNNER_LINE, quantity: 3 }],
      total: 23700,
    }

    page.answer.mockReturnValueOnce({ data: { changeCartItem: changedCart } })
    page.answer.mockReturnValueOnce(createRefusal('INTERNAL'))

    fillOrderForm()

    const [increase] = screen.getAllByRole('button', {
      name: 'Increase quantity',
    })

    fireEvent.click(increase ?? document.body)

    placeOrder()

    expect((await screen.findByRole('alert')).textContent).toMatch(
      /cart was still being updated/,
    )

    expect(page.answer.mock.calls).toEqual([['Cart'], ['ChangeCartItem']])

    placeOrder()

    await waitFor(() => expect(getSent(page)).toHaveLength(1))

    expect(getSent(page)[0]).toMatchObject({
      input: { expectedTotal: 23700 },
    })
  })
})
