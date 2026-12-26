import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_NAME } from '@swoosh/shared'
import { HomeScreen } from './home-screen'

describe('HomeScreen', () => {
  test('shows the shop name as its only main heading', () => {
    render(<HomeScreen />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe(SHOP_NAME)
  })
})
