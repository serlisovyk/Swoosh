import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_NAME } from '@swoosh/shared'
import HomePage from './page'

describe('HomePage', () => {
  test('shows the shop name as its main heading', () => {
    render(<HomePage />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe(SHOP_NAME)
  })

  test('links to the home page', () => {
    render(<HomePage />)

    const link = screen.getByRole('link', { name: 'Go to the home page' })

    expect(link.getAttribute('href')).toBe('/')
  })
})
