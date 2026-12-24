import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { NotFoundScreen } from './not-found-screen'

describe('NotFoundScreen', () => {
  test('says that the page was not found', () => {
    render(<NotFoundScreen />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Error Page not found')
  })

  test.each([
    ['Home page', '/'],
    ['Catalog', '/catalog'],
  ])('links "%s" to %s', (name, address) => {
    render(<NotFoundScreen />)

    const link = screen.getByRole('link', { name })

    expect(link.getAttribute('href')).toBe(address)
  })

  test('hides the large digits from screen readers', () => {
    render(<NotFoundScreen />)

    const digits = screen.getByText('404')

    expect(digits.getAttribute('aria-hidden')).toBe('true')
  })
})
