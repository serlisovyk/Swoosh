import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockPathname } from '@/tests/utils'

const usePathname = mockPathname()

const { NavLink } = await import('./nav-link')

describe('NavLink', () => {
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
