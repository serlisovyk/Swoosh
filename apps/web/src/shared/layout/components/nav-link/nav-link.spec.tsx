import { beforeEach, describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockPathname } from '@/tests/utils'

const usePathname = mockPathname()

const { NavLink } = await import('./nav-link')

describe('NavLink', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'))

  test.each([
    ['/catalog', 'page'],
    ['/catalog/men', 'true'],
    ['/catalog-archive', null],
    ['/', null],
  ])('on %s has aria-current %s', (pathname, current) => {
    usePathname.mockReturnValue(pathname)

    render(<NavLink href="/catalog">Catalog</NavLink>)

    const link = screen.getByRole('link', { name: 'Catalog' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(link.getAttribute('aria-current')).toBe(current)
  })

  test.each([
    ['/catalog?category=running', '/catalog?category=running', 'page'],
    ['/catalog?category=running&page=2', '/catalog?category=running', 'page'],
    ['/catalog?category=running', '/catalog?category=boots', null],
    ['/catalog?category=running', '/catalog', null],
    ['/catalog/men?category=running', '/catalog?category=running', null],
    ['/catalog/men?category=running', '/catalog', null],
    ['/catalog/men?category=running', '/catalog/men', 'page'],
    ['/catalog?color=Black', '/catalog', 'page'],
  ])('on %s a link to %s has aria-current %s', (address, href, current) => {
    const [pathname = '', search = ''] = address.split('?')
    usePathname.mockReturnValue(pathname)

    window.history.replaceState(null, '', `?${search}`)

    render(<NavLink href={href}>Link</NavLink>)

    const link = screen.getByRole('link', { name: 'Link' })

    expect(link.getAttribute('aria-current')).toBe(current)
  })

  test('takes the class it is given instead of its own', () => {
    render(
      <>
        <NavLink href="/blog">Blog</NavLink>
        <NavLink href="/cart" className="icon">
          Cart
        </NavLink>
      </>,
    )

    const blog = screen.getByRole('link', { name: 'Blog' })
    const cart = screen.getByRole('link', { name: 'Cart' })

    expect(blog.className).toBe('navLink')
    expect(cart.className).toBe('icon')
  })
})
