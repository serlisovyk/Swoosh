import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import type { getDelivery } from '@/features/delivery'

const readDelivery = jest.fn<typeof getDelivery>()

jest.unstable_mockModule('@/features/delivery', () => ({
  getDelivery: readDelivery,
}))

const { CheckoutDelivery } = await import('./checkout-delivery')

describe('CheckoutDelivery', () => {
  test('shows a text without the shops', async () => {
    readDelivery.mockResolvedValue(undefined)

    render(await CheckoutDelivery())

    expect(screen.getByRole('alert').textContent).toBe(
      'The shops could not be loaded right now. Please try again later.',
    )
    expect(screen.queryByRole('button')).toBeNull()
  })
})
