import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { mockNextImage, mockPathname } from '@/tests/utils'

const usePathname = mockPathname()
await mockNextImage()

const { Header } = await import('./header')

describe('Header', () => {
  test('leads home through its logo', () => {
    render(<Header />)

    const logo = screen.getByRole('link', { name: 'Swoosh Store' })

    expect(logo.getAttribute('href')).toBe('/')
  })

  test.each([
    [
      'Pages',
      [
        ['About us', '/about'],
        ['Blog', '/blog'],
        ['Delivery', '/delivery'],
        ['Payment', '/delivery#payment'],
        ['Contacts', '/contacts'],
        ['Custom order', '/custom-order'],
      ],
    ],
    [
      'Catalog',
      [
        ['Catalog', '/catalog'],
        ["Men's", '/catalog/men'],
        ["Women's", '/catalog/women'],
        ["Kids'", '/catalog/kids'],
        ['Sale', '/catalog/sale'],
      ],
    ],
  ])('has the links of the navigation "%s"', (name, expected) => {
    render(<Header />)

    const links = within(screen.getByRole('navigation', { name })).getAllByRole(
      'link',
    )

    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual(expected)
  })

  test.each([
    ['Sign in / Register', '/sign-in'],
    ['Account', '/account'],
    ['Search', '/search'],
    ['Favorites', '/favorites'],
    ['Cart', '/cart'],
  ])('links "%s" to %s', (name, address) => {
    render(<Header />)

    const link = screen.getByRole('link', { name })

    expect(link.getAttribute('href')).toBe(address)
  })

  test('marks the icon of the open page', () => {
    usePathname.mockReturnValue('/cart')

    render(<Header />)

    const cart = screen.getByRole('link', { name: 'Cart' })

    expect(cart.getAttribute('aria-current')).toBe('page')
  })
})
