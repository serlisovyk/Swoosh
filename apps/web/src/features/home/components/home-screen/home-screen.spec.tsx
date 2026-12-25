import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_NAME } from '@swoosh/shared'

jest.unstable_mockModule('../server-categories', () => ({
  ServerCategories: () => <p>Server list</p>,
}))
jest.unstable_mockModule('../browser-categories', () => ({
  BrowserCategories: () => <p>Browser list</p>,
}))

const { HomeScreen } = await import('./home-screen')

describe('HomeScreen', () => {
  test('shows the shop name as its main heading', () => {
    render(<HomeScreen />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe(SHOP_NAME)
  })

  test('links to the home page', () => {
    render(<HomeScreen />)

    const link = screen.getByRole('link', { name: 'Go to the home page' })

    expect(link.getAttribute('href')).toBe('/')
  })

  test('shows the list of the server and the list of the browser', () => {
    render(<HomeScreen />)

    const headings = screen.getAllByRole('heading', { level: 2 })

    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Read on the server',
      'Read in the browser',
    ])
    expect(screen.getByText('Server list')).toBeTruthy()
    expect(screen.getByText('Browser list')).toBeTruthy()
  })
})
