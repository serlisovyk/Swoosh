import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { DELIVERY } from '@/tests/constants'
import type { getDelivery } from '../../../../api'

const readDelivery = jest.fn<typeof getDelivery>()

jest.unstable_mockModule('../../../../api', () => ({
  getDelivery: readDelivery,
}))

const { PickupShops } = await import('./pickup-shops')

describe('PickupShops', () => {
  test('gives the address and the hours of each shop', async () => {
    readDelivery.mockResolvedValue(DELIVERY)

    render(await PickupShops())

    const shop = screen.getByRole('listitem')

    expect(shop.textContent).toBe(
      'Swoosh Harbor, 1 Harbor Road. Daily from 9 AM to 8 PM',
    )
  })

  test('says that the shops could not be loaded', async () => {
    readDelivery.mockResolvedValue(undefined)

    render(await PickupShops())

    expect(screen.getByText(/shops could not be loaded/)).toBeTruthy()
    expect(screen.queryByRole('list')).toBeNull()
  })
})
