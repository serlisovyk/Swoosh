import { beforeEach, describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_NAME } from '@swoosh/shared'
import { mockNextImage, stubResizeObserver } from '@/tests/utils'

await mockNextImage()

const { HomeScreen } = await import('./home-screen')

describe('HomeScreen', () => {
  beforeEach(stubResizeObserver)

  test('shows the shop name as its only main heading', () => {
    render(<HomeScreen />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe(SHOP_NAME)
  })

  test('shows the offers and the advantages', () => {
    render(<HomeScreen />)

    expect(screen.getByRole('list', { name: 'Offers' })).toBeTruthy()
    expect(screen.getByText('Original pairs only')).toBeTruthy()
  })
})
