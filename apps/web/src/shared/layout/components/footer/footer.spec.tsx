import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { mockNextImage, mockPathname } from '@/tests/utils'

mockPathname()
await mockNextImage()

const { Footer } = await import('./footer')

describe('Footer', () => {
  test('has the headings of its columns and of the newsletter', () => {
    render(<Footer newsletterForm={<form aria-label="Newsletter" />} />)

    const headings = screen.getAllByRole('heading', { level: 2 })

    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Information',
      'Products',
      'Store',
      'Newsletter',
    ])
  })

  test('puts the given form into the block of the newsletter', () => {
    render(<Footer newsletterForm={<form aria-label="Newsletter" />} />)

    const form = screen.getByRole('form', { name: 'Newsletter' })

    expect(form.closest('section')?.textContent).toContain(
      'Subscribe to news and discounts',
    )
  })

  test('has no block of the newsletter without its form', () => {
    render(<Footer />)

    expect(screen.queryByRole('heading', { name: 'Newsletter' })).toBeNull()
    expect(screen.queryByText('Subscribe to news and discounts')).toBeNull()
  })

  test.each([
    ['About us', '/about'],
    ['Blog', '/blog'],
    ['Delivery', '/delivery'],
    ['Payment', '/delivery#payment'],
    ['Contacts', '/contacts'],
    ['Catalog', '/catalog'],
    ["Men's", '/catalog/men'],
    ["Women's", '/catalog/women'],
    ["Kids'", '/catalog/kids'],
    ['Sale', '/catalog/sale'],
    ['Account', '/account'],
    ['Favorites', '/favorites'],
    ['Cart', '/cart'],
  ])('links "%s" to %s in a column and in a section', (name, address) => {
    render(<Footer />)

    const links = within(
      screen.getByRole('navigation', { name: 'Footer' }),
    ).getAllByRole('link', { name })

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      address,
      address,
    ])
  })

  test('starts with the sections of a phone closed', () => {
    render(<Footer />)

    const sections = [...document.querySelectorAll('details')]

    expect(sections.map((section) => section.open)).toEqual([
      false,
      false,
      false,
    ])
  })

  test.each([
    ['555-0147', 'tel:555-0147'],
    ['hello@example.com', 'mailto:hello@example.com'],
    ['Instagram', 'https://www.instagram.com/'],
    ['Facebook', 'https://www.facebook.com/'],
    ['Twitter', 'https://twitter.com/'],
    ['Privacy policy', '/privacy'],
    ['Source code on GitHub', 'https://github.com/serlisovyk/Swoosh'],
    ['Swoosh Store', '/'],
  ])('links "%s" to %s', (name, address) => {
    render(<Footer />)

    const link = screen.getByRole('link', { name })

    expect(link.getAttribute('href')).toBe(address)
  })

  test('gives the addresses of the two shops', () => {
    render(<Footer />)

    expect(screen.getByText('12 Central Street')).toBeDefined()
    expect(screen.getByText('45 Garden Street')).toBeDefined()
  })

  test('names the author and says that the shop is a demo', () => {
    render(<Footer />)

    expect(screen.getByText('Serhii Lisovyk · 2026')).toBeDefined()
    expect(
      screen.getByText(
        'This is a demo project, not a real shop. Orders are not delivered and no money is taken.',
      ),
    ).toBeDefined()
  })
})
