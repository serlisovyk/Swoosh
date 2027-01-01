import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import type { getDelivery } from '@/features/delivery'
import { DELIVERY, SHOP_CONTACTS } from '@/tests/constants'
import type { getShopContacts } from '../../api'

const readDelivery = jest.fn<typeof getDelivery>()
const readContacts = jest.fn<typeof getShopContacts>()

jest.unstable_mockModule('@/features/delivery', () => ({
  getDelivery: readDelivery,
}))

jest.unstable_mockModule('../../api', () => ({
  getShopContacts: readContacts,
}))

const { FooterContacts } = await import('./footer-contacts')

const SECOND_SHOP = {
  __typename: 'PickupShop' as const,
  id: 'market',
  name: 'Swoosh Market',
  address: '7 Market Street',
  openingHours: 'Daily from 11 AM to 7 PM',
}

describe('FooterContacts', () => {
  beforeEach(() => {
    readContacts.mockResolvedValue(SHOP_CONTACTS)
    readDelivery.mockResolvedValue({
      ...DELIVERY,
      shops: [...DELIVERY.shops, SECOND_SHOP],
    })
  })

  test.each([
    ['+1 (555) 014-7000', 'tel:+15550147000'],
    ['shop@example.com', 'mailto:shop@example.com'],
  ])('links "%s" to %s', async (name, address) => {
    render(await FooterContacts())

    const link = screen.getByRole('link', { name })

    expect(link.getAttribute('href')).toBe(address)
  })

  test('gives the addresses of the open shops in their order', async () => {
    const { container } = render(await FooterContacts())

    const addresses = [...container.querySelectorAll('span')]

    expect(addresses.map((address) => address.textContent)).toEqual([
      '1 Harbor Road',
      '7 Market Street',
    ])
  })

  test('keeps its place empty when the API cannot be read', async () => {
    readContacts.mockResolvedValue(undefined)
    readDelivery.mockResolvedValue(undefined)

    const { container } = render(await FooterContacts())

    expect(container.textContent).toBe('')
    expect(screen.queryByRole('link')).toBeNull()
  })

  test('gives the shops when only the contacts cannot be read', async () => {
    readContacts.mockResolvedValue(undefined)

    render(await FooterContacts())

    expect(screen.getByText('1 Harbor Road')).toBeDefined()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
