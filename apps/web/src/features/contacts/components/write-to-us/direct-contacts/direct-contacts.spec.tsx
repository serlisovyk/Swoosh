import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_CONTACTS } from '@/tests/constants'
import type { getShopContacts } from '../../../api'

const readContacts = jest.fn<typeof getShopContacts>()

jest.unstable_mockModule('../../../api', () => ({
  getShopContacts: readContacts,
}))

const { DirectContacts } = await import('./direct-contacts')

describe('DirectContacts', () => {
  test('gives the email to write to', async () => {
    readContacts.mockResolvedValue(SHOP_CONTACTS)

    const { container } = render(await DirectContacts({ hasPhone: false }))

    const email = screen.getByRole('link', { name: 'shop@example.com' })

    expect(container.textContent).toBe('write to us at shop@example.com')
    expect(email.getAttribute('href')).toBe('mailto:shop@example.com')
  })

  test('adds the phone to call', async () => {
    readContacts.mockResolvedValue(SHOP_CONTACTS)

    const { container } = render(await DirectContacts({ hasPhone: true }))

    const phone = screen.getByRole('link', { name: '+1 (555) 014-7000' })

    expect(container.textContent).toBe(
      'write to us at shop@example.com or call +1 (555) 014-7000',
    )
    expect(phone.getAttribute('href')).toBe('tel:+15550147000')
  })

  test('leads to the contacts page when the API cannot be read', async () => {
    readContacts.mockResolvedValue(undefined)

    const { container } = render(await DirectContacts({ hasPhone: true }))

    const link = screen.getByRole('link', { name: 'contacts page' })

    expect(container.textContent).toBe('write to us from the contacts page')
    expect(link.getAttribute('href')).toBe('/contacts')
  })
})
