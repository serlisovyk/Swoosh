import { afterEach, describe, expect, jest, test } from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { CartItemState, PromoCodeProblem } from '@/shared/graphql/generated'
import { CART, RUNNER_LINE } from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createApiWrapper,
  createRefusal,
  mockNextImage,
} from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import type { Cart, PromoCode } from '../../types'

await mockNextImage()

const { CartContent } = await import('../cart-content')

const PAUSE_MS = 400

const APPLIED_CODE: PromoCode = {
  __typename: 'AppliedPromoCode',
  code: 'SALE10',
  discount: 2080,
  problem: null,
}

const CART_WITH_CODE: Cart = {
  ...CART,
  promoCode: APPLIED_CODE,
  total: 18720,
}

const ONE_LINE_CART: Cart = { ...CART, items: [RUNNER_LINE] }

const REASONS = [
  [PromoCodeProblem.SWITCHED_OFF, 'This promo code is switched off.'],
  [PromoCodeProblem.EXPIRED, 'This promo code has expired.'],
  [PromoCodeProblem.USED_UP, 'This promo code is used up.'],
  [
    PromoCodeProblem.NO_FULL_PRICE_ITEMS,
    'This code does not work on sale items.',
  ],
  [
    PromoCodeProblem.BELOW_MINIMUM,
    'The items at full price are below the minimum for this code.',
  ],
] as const

async function renderCart(cart: Cart = CART) {
  const api = createApiClient()
  api.answer.mockReturnValueOnce({ data: { cart } })
  render(<CartContent />, { wrapper: createApiWrapper(api.client) })

  await screen.findByRole('region', { name: 'Summary' })

  return api
}

function getCodeField() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Promo code' })
}

function apply(code: string) {
  fireEvent.change(getCodeField(), { target: { value: code } })
  fireEvent.click(screen.getByRole('button', { name: 'Apply promo code' }))
}

function getSums() {
  const summary = within(screen.getByRole('region', { name: 'Summary' }))

  return summary
    .getAllByRole('term')
    .map((term) => `${term.textContent} ${term.nextSibling?.textContent}`)
}

function getQuantity() {
  return screen.getByRole<HTMLInputElement>('textbox', {
    name: 'Quantity of Runner, size 41',
  })
}

function increase() {
  fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
}

function answerApplied(cart: Cart = CART_WITH_CODE): ApiAnswer {
  return { data: { applyPromoCode: cart } }
}

function wait(milliseconds: number) {
  return act(() => jest.advanceTimersByTimeAsync(milliseconds))
}

describe('CartSummary', () => {
  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('applies a code and shows what it takes off', async () => {
    const { answer, request } = await renderCart()
    answer.mockReturnValueOnce(answerApplied())

    apply(' sale10 ')

    await screen.findByRole('button', { name: 'Remove promo code SALE10' })

    expect(request).toHaveBeenLastCalledWith(
      { input: { code: ' sale10 ' } },
      undefined,
    )
    expect(getSums()).toEqual([
      'Subtotal $208',
      'Promo code SALE10 −$20.80',
      'Total $187.20',
    ])
    expect(screen.queryByRole('textbox', { name: 'Promo code' })).toBeNull()
  })

  test.each([['INVALID', 'There is no such promo code.'], ...REASONS] as const)(
    'says why a code is refused as %s',
    async (code, reason) => {
      const { answer } = await renderCart()
      answer.mockReturnValueOnce(createRefusal('VALIDATION_FAILED', { code }))

      apply('SALE10')

      expect(await screen.findByText(reason)).toBeTruthy()
      expect(getCodeField().value).toBe('SALE10')
      expect(getCodeField().getAttribute('aria-invalid')).toBe('true')
      expect(getSums()).toEqual(['Subtotal $208', 'Total $208'])
      expect(getToasts()).toEqual([])
    },
  )

  test.each([
    ['   ', 'Enter a promo code.'],
    ['A'.repeat(31), 'A promo code has up to 30 characters.'],
  ])('sends nothing for the code "%s"', async (code, reason) => {
    const { request } = await renderCart()

    apply(code)

    expect(await screen.findByText(reason)).toBeTruthy()
    expect(request).toHaveBeenCalledTimes(1)
  })

  test('says in the form that there were too many tries', async () => {
    const { answer } = await renderCart()
    answer.mockReturnValueOnce(createRefusal('TOO_MANY_REQUESTS'))

    apply('SALE10')

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toBe(
      'Too many requests. Try again a little later.',
    )
    expect(getCodeField().value).toBe('SALE10')
    expect(getToasts()).toEqual([])
  })

  test.each(REASONS)(
    'keeps a code that is %s in the cart',
    async (problem, reason) => {
      const promoCode = { ...APPLIED_CODE, discount: 0, problem }

      await renderCart({ ...CART, promoCode })

      expect(screen.getByText(reason)).toBeTruthy()
      expect(screen.getByText('SALE10')).toBeTruthy()
      expect(
        screen.getByRole('button', { name: 'Remove promo code SALE10' }),
      ).toBeTruthy()
      expect(getSums()).toEqual(['Subtotal $208', 'Total $208'])
    },
  )

  test('removes a code and offers an empty field again', async () => {
    const { answer } = await renderCart()
    answer.mockReturnValueOnce(answerApplied())
    answer.mockReturnValueOnce({ data: { removePromoCode: CART } })

    apply('SALE10')

    fireEvent.click(
      await screen.findByRole('button', { name: 'Remove promo code SALE10' }),
    )

    await screen.findByRole('textbox', { name: 'Promo code' })

    expect(getCodeField().value).toBe('')
    expect(getSums()).toEqual(['Subtotal $208', 'Total $208'])
  })

  test('applies a code after the quantity that is on its way', async () => {
    const { answer, delay, request } = await renderCart(ONE_LINE_CART)
    const items = [{ ...RUNNER_LINE, quantity: 3 }]

    answer.mockReturnValueOnce({
      data: { changeCartItem: { ...CART, items } },
    })

    answer.mockReturnValueOnce(answerApplied({ ...CART_WITH_CODE, items }))
    delay.mockReturnValueOnce(1000)
    jest.useFakeTimers()

    increase()
    await wait(PAUSE_MS)
    apply('SALE10')
    await wait(10)

    expect(request).toHaveBeenCalledTimes(2)

    await wait(1000)

    expect(request).toHaveBeenCalledTimes(3)
    expect(getQuantity().value).toBe('3')
    expect(getSums()).toContain('Promo code SALE10 −$20.80')
  })

  test('keeps a waiting quantity when a code is applied first', async () => {
    const { answer, request } = await renderCart(ONE_LINE_CART)
    const items = [{ ...RUNNER_LINE, quantity: 3 }]

    answer.mockReturnValueOnce(
      answerApplied({ ...CART_WITH_CODE, items: [RUNNER_LINE] }),
    )

    answer.mockReturnValueOnce({
      data: { changeCartItem: { ...CART_WITH_CODE, items } },
    })

    jest.useFakeTimers()

    increase()
    apply('SALE10')
    await wait(10)

    expect(request).toHaveBeenCalledTimes(2)
    expect(getQuantity().value).toBe('3')

    await wait(PAUSE_MS)

    expect(request).toHaveBeenCalledTimes(3)
    expect(getQuantity().value).toBe('3')
    expect(getSums()).toContain('Promo code SALE10 −$20.80')
  })

  test('leads to the checkout', async () => {
    await renderCart()

    const link = screen.getByRole('link', { name: 'Checkout' })

    expect(link.getAttribute('href')).toBe('/checkout')
  })

  test.each([
    CartItemState.NOT_ENOUGH_STOCK,
    CartItemState.OUT_OF_STOCK,
    CartItemState.WITHDRAWN,
  ])('asks to mend a line in %s instead of leading on', async (state) => {
    await renderCart({ ...CART, items: [{ ...RUNNER_LINE, state }] })

    expect(screen.queryByRole('link', { name: 'Checkout' })).toBeNull()
    expect(screen.getByText(/To check out, change the quantity/)).toBeTruthy()
  })
})
