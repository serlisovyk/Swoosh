import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('./delivery-ways/courier-terms', () => ({
  CourierTerms: () => use(UNFINISHED),
}))

jest.unstable_mockModule('./delivery-ways/pickup-shops', () => ({
  PickupShops: () => use(UNFINISHED),
}))

const { DeliveryScreen } = await import('./delivery-screen')

describe('DeliveryScreen', () => {
  test('names the ways of delivery and of payment before the API answers', () => {
    render(<DeliveryScreen />)

    const ways = screen.getAllByRole('heading', { level: 3 })

    expect(ways.map((way) => way.textContent)).toEqual([
      'Courier to your door',
      'Free pickup from our shops',
      'Online by card',
      'By card or cash on receipt',
    ])
    expect(screen.getByText('Loading the shops…')).toBeTruthy()
  })

  test('says how much can be paid online', () => {
    render(<DeliveryScreen />)

    expect(screen.getByText(/^Pay up to \$10,000 on the page/)).toBeTruthy()
  })

  test('has the payment at the anchor that the links lead to', () => {
    render(<DeliveryScreen />)

    const payment = screen.getByRole('heading', { name: 'Payment' })

    expect(payment.closest('#payment')).not.toBeNull()
  })

  test('leads to the custom order form', () => {
    render(<DeliveryScreen />)

    const link = screen.getByRole('link', { name: 'custom order form' })

    expect(link.getAttribute('href')).toBe('/custom-order')
  })
})
