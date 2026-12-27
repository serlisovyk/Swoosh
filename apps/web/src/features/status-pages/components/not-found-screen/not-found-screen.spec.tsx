import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { mockPathname } from '@/tests/utils'

mockPathname()

const { NotFoundScreen } = await import('./not-found-screen')

describe('NotFoundScreen', () => {
  test('says that the page was not found', () => {
    render(<NotFoundScreen />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Error Page not found')
  })

  test('leads from the shop to this page in its breadcrumbs', () => {
    render(<NotFoundScreen />)

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumbs' })
    const link = within(breadcrumbs).getByRole('link', { name: 'Swoosh Store' })
    const current = within(breadcrumbs).getByText('Page not found')

    expect(link.getAttribute('href')).toBe('/')
    expect(current.getAttribute('aria-current')).toBe('page')
  })

  test('searches the catalog', () => {
    render(<NotFoundScreen />)

    const field = screen.getByRole<HTMLInputElement>('searchbox', {
      name: 'Search the catalog',
    })

    expect(field.form?.getAttribute('action')).toBe('/catalog')
  })

  test('has one button, to the home page', () => {
    render(<NotFoundScreen />)

    const link = screen.getByRole('link', { name: 'Home page' })

    expect(link.getAttribute('href')).toBe('/')
    expect(screen.queryByRole('link', { name: 'Catalog' })).toBeNull()
  })

  test('hides the large digits from screen readers', () => {
    render(<NotFoundScreen />)

    const digits = screen.getByText('404')

    expect(digits.getAttribute('aria-hidden')).toBe('true')
  })
})
