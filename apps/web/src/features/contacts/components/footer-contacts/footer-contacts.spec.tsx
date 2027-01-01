import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { FooterContacts } from './footer-contacts'

describe('FooterContacts', () => {
  test.each([
    ['555-0147', 'tel:555-0147'],
    ['hello@example.com', 'mailto:hello@example.com'],
  ])('links "%s" to %s', (name, address) => {
    render(<FooterContacts />)

    const link = screen.getByRole('link', { name })

    expect(link.getAttribute('href')).toBe(address)
  })

  test('gives the addresses of the two shops', () => {
    render(<FooterContacts />)

    expect(screen.getByText('12 Central Street')).toBeDefined()
    expect(screen.getByText('45 Garden Street')).toBeDefined()
  })
})
