import { afterEach, describe, expect, jest, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { SessionContext } from '@/shared/session/context'
import { CART, GUEST, RUNNER_LINE, TRAINER_LINE } from '@/tests/constants'
import {
  createApiClient,
  createApiWrapper,
  createRefusal,
  mockPathname,
} from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import type { AddToCartProps } from '../../types'

mockPathname()

const { AddToCart } = await import('./add-to-cart')

const { CartIconLink } = await import('../cart-icon-link')

const SIZE = { id: 'black-41', stock: 3 }

const SAVED_CART = { ...CART, items: [TRAINER_LINE] }

async function renderPurchase(size: AddToCartProps['size']) {
  const api = createApiClient()
  api.answer.mockReturnValueOnce({ data: { cart: SAVED_CART } })

  const onSizeMissing = jest.fn()

  render(
    <SessionContext value={GUEST}>
      <CartIconLink />
      <AddToCart size={size} onSizeMissing={onSizeMissing} />
    </SessionContext>,
    { wrapper: createApiWrapper(api.client) },
  )

  await screen.findByRole('link', { name: 'Cart, 1 pair' })

  return { ...api, onSizeMissing }
}

function getButton() {
  return screen.getByRole('button', { name: 'Add to cart' })
}

function getQuantity() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Quantity' })
}

function increase(times: number) {
  for (let press = 0; press < times; press += 1) {
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
  }
}

describe('AddToCart', () => {
  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('asks for a size and sends nothing without one', async () => {
    const { onSizeMissing, request } = await renderPurchase(undefined)

    fireEvent.click(getButton())

    expect(onSizeMissing).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledTimes(1)
  })

  test('adds the pairs of the size, also to the icon of the header', async () => {
    const { answer, request } = await renderPurchase(SIZE)
    const added = { ...CART, items: [TRAINER_LINE, RUNNER_LINE] }
    answer.mockReturnValueOnce({ data: { addToCart: added } })

    increase(1)

    expect(getButton().querySelector('.lucide-handbag')).toBeTruthy()

    fireEvent.click(getButton())

    await screen.findByRole('link', { name: 'Cart, 3 pairs' })

    expect(request).toHaveBeenLastCalledWith(
      { input: { sizeId: 'black-41', quantity: 2 } },
      undefined,
    )
    expect(getButton().querySelector('.lucide-handbag-check')).toBeTruthy()
    expect(getToasts().map(({ text }) => text)).toEqual(['Added to cart'])
  })

  test.each([
    [3, '3'],
    [25, '10'],
  ])('goes up to the stock of %i and to 10', async (stock, shown) => {
    await renderPurchase({ ...SIZE, stock })

    increase(12)

    expect(getQuantity().value).toBe(shown)
  })

  test.each([
    [
      'the cart is full',
      createRefusal('CONFLICT'),
      'The cart holds up to 20 different items.',
    ],
    [
      'the stock is short',
      createRefusal('VALIDATION_FAILED', { quantity: 'INVALID' }),
      'Not enough pairs in stock, 10 at most.',
    ],
  ])('says that %s', async (_case, refusal, message) => {
    const { answer } = await renderPurchase(SIZE)
    answer.mockReturnValueOnce(refusal)
    answer.mockReturnValue({ data: { cart: SAVED_CART } })

    fireEvent.click(getButton())

    await waitFor(() =>
      expect(getToasts().map(({ text }) => text)).toEqual([message]),
    )
  })
})
