import type { ComponentPropsWithRef } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { IconButtonLink } from './icon-button-link'

function RouterLink({ children, ...linkProps }: ComponentPropsWithRef<'a'>) {
  return (
    <a {...linkProps} data-router>
      {children}
    </a>
  )
}

describe('IconButtonLink', () => {
  test('is a plain link with a counter', () => {
    render(
      <IconButtonLink
        href="/cart"
        icon="handbag"
        aria-label="Cart, 7 items"
        count={7}
      />,
    )

    const link = screen.getByRole('link', { name: 'Cart, 7 items' })

    expect(link.getAttribute('href')).toBe('/cart')
    expect([...link.classList]).toEqual(['iconButton'])
    expect(link.textContent).toBe('7')
    expect(link.querySelector('svg')).not.toBeNull()
  })

  test('renders the link component it is given', () => {
    render(
      <IconButtonLink
        as={RouterLink}
        href="/search"
        icon="search"
        aria-label="Search"
        className="wide"
      />,
    )

    const link = screen.getByRole('link', { name: 'Search' })

    expect(link.hasAttribute('data-router')).toBe(true)
    expect(link.getAttribute('href')).toBe('/search')
    expect([...link.classList]).toEqual(['iconButton', 'wide'])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <IconButtonLink href="/search" icon="search" aria-label="Search" />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
