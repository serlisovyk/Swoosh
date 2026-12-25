import type { ComponentPropsWithRef } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Breadcrumbs } from '.'

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Catalog', href: '/catalog' },
]

function RouterLink({ children, ...linkProps }: ComponentPropsWithRef<'a'>) {
  return (
    <a {...linkProps} data-router>
      {children}
    </a>
  )
}

describe('Breadcrumbs', () => {
  test('links to the pages above the current one', () => {
    render(<Breadcrumbs links={LINKS} current="Running shoes" />)

    const links = screen.getAllByRole('link')

    expect(
      screen.getByRole('navigation', { name: 'Breadcrumbs' }),
    ).toBeDefined()
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/catalog',
    ])
    expect(screen.getAllByRole('listitem')).toHaveProperty('length', 3)
  })

  test('marks the current page, which is not a link', () => {
    render(<Breadcrumbs links={LINKS} current="Running shoes" />)

    const current = screen.getByText('Running shoes')

    expect(current.getAttribute('aria-current')).toBe('page')
    expect(current.closest('a')).toBeNull()
  })

  test('renders the link component it is given', () => {
    render(<Breadcrumbs as={RouterLink} links={LINKS} current="Shoes" />)

    const link = screen.getByRole('link', { name: 'Catalog' })

    expect(link.hasAttribute('data-router')).toBe(true)
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <Breadcrumbs links={LINKS} current="Running shoes" />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
