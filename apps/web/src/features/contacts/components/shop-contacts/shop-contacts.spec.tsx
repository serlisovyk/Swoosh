import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { getDelivery } from '@/features/delivery'
import { DELIVERY, SHOP_CONTACTS } from '@/tests/constants'
import { mockNextImage } from '@/tests/utils'
import type { getShopContacts } from '../../api'

const readDelivery = jest.fn<typeof getDelivery>()
const readContacts = jest.fn<typeof getShopContacts>()

await mockNextImage()

HTMLElement.prototype.scrollIntoView = () => {}

jest.unstable_mockModule('@/features/delivery', () => ({
  getDelivery: readDelivery,
}))

jest.unstable_mockModule('../../api', () => ({
  getShopContacts: readContacts,
}))

const { ShopContacts } = await import('./shop-contacts')

const SECOND_SHOP = {
  __typename: 'PickupShop' as const,
  id: 'market',
  name: 'Swoosh Market',
  address: '7 Market & Mill Street, unit #2',
  openingHours: 'Daily from 11 AM to 7 PM',
}

async function renderShops() {
  readDelivery.mockResolvedValue({
    ...DELIVERY,
    shops: [...DELIVERY.shops, SECOND_SHOP],
  })

  render(await ShopContacts())
}

function getLink(name: string) {
  return screen.getByRole('link', { name })
}

describe('ShopContacts', () => {
  beforeEach(() => void readContacts.mockResolvedValue(SHOP_CONTACTS))

  test('has a tab for each shop, the first one open', async () => {
    await renderShops()

    const tabs = screen.getAllByRole('tab')
    const panel = screen.getByRole('tabpanel')

    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'Swoosh Harbor',
      'Swoosh Market',
    ])
    expect(panel.textContent).toContain('1 Harbor Road')
    expect(panel.textContent).toContain('Daily from 9 AM to 8 PM')
  })

  test('gives the phone, the email and the networks as links', async () => {
    await renderShops()

    const panel = within(screen.getByRole('tabpanel'))
    const phone = panel.getByRole('link', { name: SHOP_CONTACTS.phone })
    const email = panel.getByRole('link', { name: SHOP_CONTACTS.email })

    expect(phone.getAttribute('href')).toBe('tel:+15550147000')
    expect(email.getAttribute('href')).toBe('mailto:shop@example.com')
    expect(panel.getByRole('link', { name: 'Instagram' })).toBeDefined()
  })

  test('asks for the map of a shop at once', async () => {
    await renderShops()

    const map = screen.getByRole('img', { name: 'Street map' })

    expect(map.getAttribute('loading')).toBe('eager')
    expect(map.getAttribute('fetchpriority')).toBe('high')
  })

  test('leads from the map of a shop to its address outside', async () => {
    await renderShops()

    fireEvent.click(screen.getByRole('tab', { name: 'Swoosh Market' }))

    const map = getLink(
      'Open Swoosh Market on the map, 7 Market & Mill Street, unit #2',
    )

    expect(map.getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=7%20Market%20%26%20Mill%20Street%2C%20unit%20%232',
    )
    expect(map.getAttribute('target')).toBe('_blank')
  })

  test('keeps the phone and the email when the shops cannot be read', async () => {
    readDelivery.mockResolvedValue(undefined)

    render(await ShopContacts())

    expect(screen.getByText(/shops could not be loaded/)).toBeDefined()
    expect(getLink(SHOP_CONTACTS.phone)).toBeDefined()
    expect(getLink(SHOP_CONTACTS.email)).toBeDefined()
    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.queryByRole('link', { name: /on the map/ })).toBeNull()
  })

  test('says that the phone and the email could not be loaded', async () => {
    readContacts.mockResolvedValue(undefined)

    await renderShops()

    const panel = screen.getByRole('tabpanel')

    expect(
      within(panel).getByText(
        'The phone and the email could not be loaded right now. Please try again later.',
      ),
    ).toBeDefined()
    expect(screen.queryByText('Phone:')).toBeNull()
    expect(screen.queryByText('Email:')).toBeNull()
    expect(getLink('Instagram')).toBeDefined()
    expect(panel.textContent).toContain('1 Harbor Road')
  })

  test('says both when nothing can be read', async () => {
    readDelivery.mockResolvedValue(undefined)
    readContacts.mockResolvedValue(undefined)

    render(await ShopContacts())

    expect(screen.getByText(/shops could not be loaded/)).toBeDefined()
    expect(screen.getByText(/email could not be loaded/)).toBeDefined()
    expect(getLink('Instagram')).toBeDefined()
  })
})
