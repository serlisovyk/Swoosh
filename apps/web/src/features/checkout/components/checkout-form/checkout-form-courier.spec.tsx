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
  GUEST,
  LOGGED_IN,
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
  typeInto,
} from '@/tests/utils'

await mockNextImage()
const replace = mockRouterReplace()
mockTurnstile()

const { CheckoutContent } = await import('../checkout-content')

const ADDRESS = {
  company: null,
  region: 'North',
  city: 'Springfield',
  street: 'Oak Street',
  house: '12, flat 4',
  postalCode: '55501',
}

const ADDRESS_ANSWER = {
  data: { myAddress: { __typename: 'Address', ...ADDRESS } },
}

const SAVE_BOX = 'Save this address to my account'

function chooseCourier() {
  fireEvent.click(getInput(/^Courier/))
}

function fillAddress() {
  typeInto(/^Region/, ' North ')
  typeInto(/^City/, 'Springfield')
  typeInto(/^Street/, 'Oak Street')
  typeInto(/^Postal code/, '55501')
  typeInto(/^House, apartment/, '12, flat 4')
}

function readSum(label: string) {
  const term = screen.getByText(label, { selector: 'dt, dt > span' })

  return term.closest('dt')?.nextElementSibling?.textContent
}

async function renderWithTotal(total: number) {
  const cart = { data: { cart: { ...CART, total } } }
  const page = await renderCheckout(CheckoutContent, GUEST, cart)

  await screen.findByRole('form', { name: 'Order' })

  return page
}

describe('CheckoutForm with a courier', () => {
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

  test('starts with a pickup and asks for no address', async () => {
    await renderWithTotal(19_999)

    expect(getInput(/^Pickup from a shop — Free/).checked).toBe(true)
    expect(getInput(/^Courier — \$12\.50/).checked).toBe(false)
    expect(screen.queryByLabelText(/^City/)).toBeNull()
    expect(readSum('Delivery')).toBe('Free')
    expect(screen.queryByText(/more for free delivery/)).toBeNull()
  })

  test('adds the courier below the threshold and says what is left', async () => {
    await renderWithTotal(19_999)

    chooseCourier()

    expect(readSum('Delivery')).toBe('$12.50')
    expect(readSum('Total')).toBe('$212.49')
    expect(screen.getByText('Add $0.01 more for free delivery')).toBeTruthy()
  })

  test('takes the courier for free from the threshold', async () => {
    await renderWithTotal(20_000)

    chooseCourier()

    expect(getInput(/^Courier — Free/).checked).toBe(true)
    expect(readSum('Delivery')).toBe('Free')
    expect(readSum('Total')).toBe('$200')
    expect(screen.queryByText(/more for free delivery/)).toBeNull()
  })

  test('counts the discount and the promo code before the threshold', async () => {
    const cart = {
      ...CART,
      subtotal: 25_000,
      discount: 5_000,
      promoCode: {
        __typename: 'CartPromoCode',
        code: 'WINTER',
        discount: 100,
        problem: null,
      },
      total: 19_900,
    }

    await renderCheckout(CheckoutContent, GUEST, { data: { cart } })

    await screen.findByRole('form', { name: 'Order' })

    chooseCourier()

    expect(readSum('Delivery')).toBe('$12.50')
    expect(screen.getByText('Add $1 more for free delivery')).toBeTruthy()
  })

  test('sends the address and no shop, with the price in the total', async () => {
    const page = await renderWithTotal(19_999)
    page.answer.mockReturnValue(createRefusal('INTERNAL'))

    fillOrderForm()
    chooseCourier()
    fillAddress()

    placeOrder()

    await screen.findByRole('alert')

    expect(getSent(page)[0]).toMatchObject({
      input: {
        deliveryMethod: 'COURIER',
        expectedTotal: 21_249,
        address: { ...ADDRESS, region: 'North' },
      },
    })
    expect(JSON.stringify(getSent(page)[0])).not.toContain('shopId')
  })

  test('keeps the address after a pickup and sends none with it', async () => {
    const page = await renderForm(CheckoutContent)
    page.answer.mockReturnValue(createRefusal('INTERNAL'))

    fillOrderForm()
    chooseCourier()
    fillAddress()
    fireEvent.click(getInput(/^Pickup/))

    placeOrder()

    await screen.findByRole('alert')

    expect(getSent(page)[0]).toMatchObject({
      input: { deliveryMethod: 'PICKUP', shopId: 'harbor' },
    })
    expect(JSON.stringify(getSent(page)[0])).not.toContain('Springfield')

    chooseCourier()

    expect(getInput(/^City/).value).toBe('Springfield')
  })

  test('asks for every part of the address but the company', async () => {
    const page = await renderForm(CheckoutContent)

    fillOrderForm()
    chooseCourier()

    placeOrder()

    await screen.findByText('Enter your region.')

    expect(screen.getByText('Enter your city.')).toBeTruthy()
    expect(screen.getByText('Enter your street.')).toBeTruthy()
    expect(screen.getByText('Enter your postal code.')).toBeTruthy()
    expect(screen.getByText('Enter your house number.')).toBeTruthy()
    expect(getInput(/^Company/).getAttribute('aria-invalid')).toBeNull()
    expect(page.answer.mock.calls).toEqual([['Cart']])
  })

  test('refuses a too long part of the address', async () => {
    const page = await renderForm(CheckoutContent)

    fillOrderForm()
    chooseCourier()
    fillAddress()
    typeInto(/^Company/, 'a'.repeat(101))

    placeOrder()

    await screen.findByText('Use up to 100 characters.')

    expect(page.answer.mock.calls).toEqual([['Cart']])
  })

  test('puts a refusal of a part of the address under it', async () => {
    const page = await renderForm(CheckoutContent)

    page.answer.mockReturnValueOnce(
      createRefusal('VALIDATION_FAILED', { 'address.city': 'INVALID' }),
    )

    fillOrderForm()
    chooseCourier()
    fillAddress()

    placeOrder()

    await waitFor(() =>
      expect(getInput(/^City/).getAttribute('aria-invalid')).toBe('true'),
    )

    await waitFor(() => expect(document.activeElement).toBe(getInput(/^City/)))
  })

  test('shows new prices after the total was refused', async () => {
    const page = await renderWithTotal(19_999)

    page.answer
      .mockReturnValueOnce(
        createRefusal('VALIDATION_FAILED', { expectedTotal: 'CHANGED' }),
      )
      .mockReturnValueOnce({ data: { cart: { ...CART, total: 19_999 } } })
      .mockReturnValueOnce({
        data: { delivery: { ...CHECKOUT_DELIVERY, courierPrice: 1500 } },
      })
      .mockReturnValueOnce(createRefusal('INTERNAL'))

    fillOrderForm()
    chooseCourier()
    fillAddress()
    placeOrder()
    await screen.findByText(/total of your order has changed/)

    expect(readSum('Delivery')).toBe('$15')

    placeOrder()

    await waitFor(() => expect(getSent(page)).toHaveLength(2))

    expect(getSent(page)[1]).toMatchObject({
      input: { expectedTotal: 21_499 },
    })
  })

  test('fills the address of a buyer from the account', async () => {
    await renderForm(CheckoutContent, LOGGED_IN, ADDRESS_ANSWER)

    chooseCourier()

    expect(getInput(/^City/).value).toBe('Springfield')
    expect(getInput(/^House, apartment/).value).toBe('12, flat 4')
    expect(getInput(/^Company/).value).toBe('')
    expect(
      screen.getByRole<HTMLInputElement>('checkbox', { name: SAVE_BOX })
        .checked,
    ).toBe(false)
  })

  test('opens with empty fields when the address cannot be read', async () => {
    const page = await renderForm(
      CheckoutContent,
      LOGGED_IN,
      new TypeError('Failed to fetch'),
    )

    page.answer.mockReturnValue(createRefusal('INTERNAL'))

    chooseCourier()
    fillAddress()
    fireEvent.click(getInput(/^I agree/))

    placeOrder()

    await screen.findByRole('alert')

    expect(getSent(page)).toHaveLength(1)
  })

  test('saves the address of a buyer who asked, after the order', async () => {
    const page = await renderForm(CheckoutContent, LOGGED_IN)
    page.answer.mockReturnValueOnce(ORDER_ANSWER)
    page.answer.mockReturnValue(EMPTY_CART_ANSWER)

    chooseCourier()
    fillAddress()
    fireEvent.click(screen.getByRole('checkbox', { name: SAVE_BOX }))
    fireEvent.click(getInput(/^I agree/))

    placeOrder()

    await waitFor(() =>
      expect(page.answer.mock.calls).toContainEqual(['UpdateAddress']),
    )

    expect(page.request.mock.calls).toContainEqual([
      { input: ADDRESS },
      undefined,
    ])
    expect(replace).toHaveBeenCalled()
  })

  test('saves no address after a refused order', async () => {
    const page = await renderForm(CheckoutContent, LOGGED_IN)
    page.answer.mockReturnValue(createRefusal('INTERNAL'))

    chooseCourier()
    fillAddress()
    fireEvent.click(screen.getByRole('checkbox', { name: SAVE_BOX }))
    fireEvent.click(getInput(/^I agree/))

    placeOrder()

    await screen.findByRole('alert')

    expect(page.answer.mock.calls).not.toContainEqual(['UpdateAddress'])
  })

  test('saves no address for a pickup', async () => {
    const page = await renderForm(CheckoutContent, LOGGED_IN)
    page.answer.mockReturnValueOnce(ORDER_ANSWER)
    page.answer.mockReturnValue(EMPTY_CART_ANSWER)

    chooseCourier()
    fireEvent.click(screen.getByRole('checkbox', { name: SAVE_BOX }))
    fireEvent.click(getInput(/^Pickup/))
    fireEvent.click(getInput(/^I agree/))

    placeOrder()

    await waitFor(() => expect(replace).toHaveBeenCalled())

    expect(page.answer.mock.calls).not.toContainEqual(['UpdateAddress'])
  })

  test('leads to the order also when the address is not saved', async () => {
    const page = await renderForm(CheckoutContent, LOGGED_IN)
    page.answer.mockReturnValueOnce(ORDER_ANSWER)

    page.answer.mockImplementation((operation) =>
      operation === 'Cart' ? EMPTY_CART_ANSWER : createRefusal('INTERNAL'),
    )

    chooseCourier()
    fillAddress()
    fireEvent.click(screen.getByRole('checkbox', { name: SAVE_BOX }))
    fireEvent.click(getInput(/^I agree/))

    placeOrder()

    await waitFor(() =>
      expect(page.answer.mock.calls).toContainEqual(['UpdateAddress']),
    )

    expect(replace).toHaveBeenCalled()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('offers a guest no saving of the address', async () => {
    await renderForm(CheckoutContent)

    chooseCourier()

    expect(screen.queryByRole('checkbox', { name: SAVE_BOX })).toBeNull()
  })
})
