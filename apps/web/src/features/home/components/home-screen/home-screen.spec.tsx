import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SHOP_NAME } from '@swoosh/shared'
import { mockNextImage, stubResizeObserver } from '@/tests/utils'
import type { ProductCollectionProps } from '../../types'

jest.unstable_mockModule('../product-collection', () => ({
  ProductCollection: ({ collection }: ProductCollectionProps) => (
    <p data-testid="collection">{collection.heading}</p>
  ),
}))

jest.unstable_mockModule('../latest-articles', () => ({
  LatestArticles: () => <p data-testid="collection">Latest articles</p>,
}))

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

  test('places the sections in the order of the design', () => {
    const { container } = render(<HomeScreen />)

    const sections = container.querySelectorAll(
      '[data-testid="collection"], section h2',
    )

    expect([...sections].map((section) => section.textContent)).toEqual([
      'New arrivals',
      'Best sellers',
      'Hit of the season',
      'Latest articles',
      'On sale',
      'High-tops that hold the ankle',
      'Running pairs for every distance',
      'Online store Swoosh Store',
    ])
  })
})
