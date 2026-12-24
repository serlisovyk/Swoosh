import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_NAME } from '@swoosh/shared'
import { App } from './app'

describe('App', () => {
  test('shows the shop name as the page heading', () => {
    render(<App />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe(SHOP_NAME)
  })

  test('links to the home page', () => {
    render(<App />)

    const link = screen.getByRole('link', { name: 'Go to the home page' })

    expect(link.getAttribute('href')).toBe('/')
  })
})
