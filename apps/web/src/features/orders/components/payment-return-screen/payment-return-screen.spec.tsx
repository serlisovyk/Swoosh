import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, render, screen } from '@testing-library/react'
import { mockRouterReplace } from '@/tests/utils'
import { keepOrderAddress } from '../../utils/order-page-address'

const replace = mockRouterReplace()

const { PaymentReturnScreen } = await import('./payment-return-screen')

describe('PaymentReturnScreen', () => {
  afterEach(() => {
    cleanup()
    sessionStorage.clear()
    replace.mockClear()
  })

  test.each([
    [true, '/order', 'token=secret', '/order?token=secret&from=payment'],
    [
      true,
      '/account/orders/order-11',
      '',
      '/account/orders/order-11?from=payment',
    ],
    [
      false,
      '/checkout/success',
      'order=id&from=payment',
      '/checkout/success?order=id',
    ],
  ])(
    'leads back to the order, paid %j: %s %s',
    (isFromSuccess, pathname, search, address) => {
      keepOrderAddress(pathname, new URLSearchParams(search))

      render(<PaymentReturnScreen isFromSuccess={isFromSuccess} />)

      expect(replace.mock.calls).toEqual([[address]])
    },
  )

  test('says where the order is when no address was kept', () => {
    render(<PaymentReturnScreen isFromSuccess />)

    const orders = screen.getByRole('link', { name: 'My orders' })
    const catalog = screen.getByRole('link', { name: 'Go to the catalog' })

    expect(screen.getByText(/in the letter/)).toBeDefined()
    expect(orders.getAttribute('href')).toBe('/account/orders')
    expect(catalog.getAttribute('href')).toBe('/catalog')
    expect(screen.queryByText(/is paid/)).toBeNull()
    expect(replace).not.toHaveBeenCalled()
  })
})
