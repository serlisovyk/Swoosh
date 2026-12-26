import { afterEach, describe, expect, jest, test } from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { CART, EMPTY_CART, RUNNER_LINE, TRAINER_LINE } from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createApiWrapper,
  createRefusal,
  mockNextImage,
} from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import type { CartLine } from '../../types'

await mockNextImage()

const { CartContent } = await import('./cart-content')

const PAUSE_MS = 400

function answerCart(lines: CartLine[] = CART.items) {
  return { data: { cart: { ...CART, items: lines } } }
}

function answerChange(quantity: number) {
  const changedLine = { ...RUNNER_LINE, quantity }

  return { data: { changeCartItem: { ...CART, items: [changedLine] } } }
}

function renderCart(first: ApiAnswer = answerCart()) {
  const api = createApiClient()
  api.answer.mockReturnValueOnce(first)

  const view = render(<CartContent />, {
    wrapper: createApiWrapper(api.client),
  })

  return { ...api, ...view }
}

async function renderLine(line: CartLine = RUNNER_LINE) {
  const cart = renderCart(answerCart([line]))

  await screen.findByRole('link', { name: line.name })
  jest.useFakeTimers()

  return cart
}

function getQuantity() {
  return screen.getByRole<HTMLInputElement>('textbox', {
    name: 'Quantity of Runner, size 41',
  })
}

function increase() {
  fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
}

function wait(milliseconds: number) {
  return act(() => jest.advanceTimersByTimeAsync(milliseconds))
}

function getToastTexts() {
  return getToasts().map(({ text }) => text)
}

describe('CartContent', () => {
  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('shows the lines and the sums of the API', async () => {
    renderCart()

    const link = await screen.findByRole('link', { name: 'Runner' })
    const [runner] = screen.getAllByRole('listitem')
    const summary = within(screen.getByRole('region', { name: 'Summary' }))

    expect(link.getAttribute('href')).toBe('/products/runner')
    expect(runner?.textContent).toContain('Color: Black')
    expect(runner?.textContent).toContain('Size: 41')
    expect(runner?.textContent).toContain('Price: $79')
    expect(runner?.textContent).toContain('Sum: $158')
    expect(getQuantity().value).toBe('2')
    expect(screen.getByRole('img').getAttribute('alt')).toBe(
      'A black runner from the side',
    )
    expect(summary.getByText('Subtotal')).toBeTruthy()
    expect(summary.getAllByText('$208')).toHaveLength(2)
    expect(summary.queryByText('Discount')).toBeNull()
  })

  test('shows what the sale takes off', async () => {
    const discounted = { ...CART, subtotal: 25000, discount: 4200 }

    renderCart({ data: { cart: discounted } })

    const summary = await screen.findByRole('region', { name: 'Summary' })

    expect(summary.textContent).toContain('Subtotal$250')
    expect(summary.textContent).toContain('Discount−$42')
    expect(summary.textContent).toContain('Total$208')
  })

  test.each([
    ['NOT_ENOUGH_STOCK', 1, 'Only 1 left', true],
    ['OUT_OF_STOCK', 0, 'Sold out', false],
    ['WITHDRAWN', 0, 'No longer on sale', false],
  ] as const)('says why a line in %s cannot be bought', async (...line) => {
    const [state, maxQuantity, reason, hasQuantity] = line

    renderCart(answerCart([{ ...RUNNER_LINE, state, maxQuantity }]))

    expect(await screen.findByText(reason)).toBeTruthy()
    expect(Boolean(screen.queryByRole('textbox', { name: /^Quantity/ }))).toBe(
      hasQuantity,
    )
    expect(
      screen.getByRole('button', { name: 'Remove Runner, size 41' }),
    ).toBeTruthy()
  })

  test('shows blank boxes, then a text and another try', async () => {
    const { answer } = renderCart(new TypeError('Failed to fetch'))

    expect(screen.getByRole('region', { name: 'Loading cart' })).toBeTruthy()

    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(screen.getByRole('alert').textContent).toBe(
      'The shop cannot be reached. Check the connection and retry.',
    )

    answer.mockReturnValueOnce(answerCart())

    fireEvent.click(retry)

    expect(await screen.findByRole('link', { name: 'Runner' })).toBeTruthy()
  })

  test('leads from an empty cart to the catalog', async () => {
    renderCart({ data: { cart: EMPTY_CART } })

    const link = await screen.findByRole('link', { name: 'Go to the catalog' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(
      screen.getByRole('heading', { name: 'Your cart is empty right now' }),
    ).toBeTruthy()
  })

  test('removes a line', async () => {
    const { answer, request } = renderCart()

    const remove = await screen.findByRole('button', {
      name: 'Remove Runner, size 41',
    })

    answer.mockReturnValueOnce({
      data: { removeCartItem: { ...CART, items: [TRAINER_LINE] } },
    })

    fireEvent.click(remove)

    await screen.findByRole('link', { name: 'Trainer' })

    expect(request).toHaveBeenLastCalledWith(
      { input: { sizeId: 'black-41' } },
      undefined,
    )
    expect(screen.queryByRole('link', { name: 'Runner' })).toBeNull()
  })

  test('clears the cart', async () => {
    const { answer } = renderCart()

    const clear = await screen.findByRole('button', { name: 'Clear cart' })
    answer.mockReturnValueOnce({ data: { clearCart: EMPTY_CART } })

    fireEvent.click(clear)

    expect(
      await screen.findByRole('link', { name: 'Go to the catalog' }),
    ).toBeTruthy()
  })

  test('sends one change for quick presses, with the last number', async () => {
    const { answer, request } = await renderLine({
      ...RUNNER_LINE,
      quantity: 1,
      maxQuantity: 10,
    })

    answer.mockReturnValueOnce(answerChange(6))

    for (let press = 0; press < 5; press += 1) increase()

    expect(getQuantity().value).toBe('6')

    await wait(PAUSE_MS - 1)

    expect(request).toHaveBeenCalledTimes(1)

    await wait(10)

    expect(request).toHaveBeenCalledTimes(2)
    expect(request).toHaveBeenLastCalledWith(
      { input: { sizeId: 'black-41', quantity: 6 } },
      undefined,
    )
    expect(getQuantity().value).toBe('6')
  })

  test('keeps the new number when an older answer comes late', async () => {
    const { answer, delay, request } = await renderLine()
    answer.mockReturnValueOnce(answerChange(3))
    answer.mockReturnValueOnce(answerChange(4))
    delay.mockReturnValueOnce(1000).mockReturnValueOnce(1000)

    increase()
    await wait(PAUSE_MS)
    increase()
    await wait(PAUSE_MS)

    expect(request).toHaveBeenCalledTimes(2)

    await wait(1000 - PAUSE_MS)

    expect(request).toHaveBeenCalledTimes(3)
    expect(getQuantity().value).toBe('4')

    await wait(1000)

    expect(getQuantity().value).toBe('4')
  })

  test('returns to the number of the server after a refusal', async () => {
    const { answer, request } = await renderLine()
    const refusal = createRefusal('VALIDATION_FAILED', { quantity: 'INVALID' })
    const fresh = { ...RUNNER_LINE, maxQuantity: 2 }
    answer.mockReturnValueOnce(refusal)
    answer.mockReturnValueOnce(answerCart([fresh]))

    increase()
    await wait(PAUSE_MS + 10)

    expect(getQuantity().value).toBe('2')
    expect(request).toHaveBeenCalledTimes(3)
    expect(getToastTexts()).toEqual(['Not enough pairs in stock, 10 at most.'])
  })

  test('reads the cart again when the product left the sale', async () => {
    const { answer } = await renderLine()

    const withdrawn = {
      ...RUNNER_LINE,
      state: 'WITHDRAWN' as const,
      maxQuantity: 0,
    }

    answer.mockReturnValueOnce(createRefusal('NOT_FOUND'))
    answer.mockReturnValueOnce(answerCart([withdrawn]))

    increase()
    await wait(PAUSE_MS + 10)

    expect(screen.getByText('No longer on sale')).toBeTruthy()
    expect(getToastTexts()).toEqual(['This item is no longer on sale.'])
  })

  test.each([
    ['the page is left', 'unmount'],
    ['the tab is closed', 'pagehide'],
  ])('sends a waiting change at once when %s', async (_case, way) => {
    const { answer, request, unmount } = await renderLine()
    answer.mockReturnValueOnce(answerChange(3))

    increase()

    if (way === 'unmount') unmount()
    if (way === 'pagehide') fireEvent(window, new Event('pagehide'))

    await wait(10)

    expect(request).toHaveBeenCalledTimes(2)
    expect(request).toHaveBeenLastCalledWith(
      { input: { sizeId: 'black-41', quantity: 3 } },
      undefined,
    )
  })

  test('drops a waiting change of a removed line', async () => {
    const { answer, request } = await renderLine()
    answer.mockReturnValueOnce({ data: { removeCartItem: EMPTY_CART } })

    increase()

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Runner, size 41' }),
    )

    await wait(PAUSE_MS + 10)

    expect(request).toHaveBeenCalledTimes(2)
    expect(getToasts()).toEqual([])
  })
})
