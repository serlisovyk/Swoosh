import { beforeEach, describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import {
  createSessionWrapper,
  mockNextImage,
  stubResizeObserver,
} from '@/tests/utils'

await mockNextImage()

const { ProductSlider } = await import('./product-slider')

const PRODUCTS = [
  RUNNER,
  { ...RUNNER, id: '2', slug: 'walker', name: 'Walker' },
]

const wrapper = createSessionWrapper()

describe('ProductSlider', () => {
  beforeEach(stubResizeObserver)

  test('names its list of cards by the heading', () => {
    render(
      <ProductSlider
        heading="Best sellers"
        products={PRODUCTS}
        viewAllHref="/catalog/hits"
      />,
      { wrapper },
    )

    const heading = screen.getByRole('heading', { level: 2 })
    const list = screen.getByRole('list', { name: 'Best sellers' })
    const cards = screen.getAllByRole('article')

    expect(heading.textContent).toBe('Best sellers')
    expect(cards).toHaveLength(2)
    expect(list.contains(cards[1] ?? null)).toBe(true)
  })

  test('leads to all of them and to each one', () => {
    render(
      <ProductSlider
        heading="Best sellers"
        products={PRODUCTS}
        viewAllHref="/catalog/hits"
      />,
      { wrapper },
    )

    const links = screen.getAllByRole('link')

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/catalog/hits',
      '/products/runner',
      '/products/walker',
    ])
  })

  test('has usual cards between two lines', () => {
    const { container } = render(
      <ProductSlider
        heading="Best sellers"
        products={PRODUCTS}
        viewAllHref="/catalog/hits"
      />,
      { wrapper },
    )

    const section = container.querySelector('section')
    const [card] = screen.getAllByRole('article')

    expect([...(section?.classList ?? [])]).toContain('bordered')
    expect([...(card?.classList ?? [])]).not.toContain('wide')
  })

  test('can have wide cards and no lines', () => {
    const { container } = render(
      <ProductSlider
        heading="On sale"
        products={PRODUCTS}
        viewAllHref="/catalog/sale"
        isWide
        hasBorders={false}
      />,
      { wrapper },
    )

    const section = container.querySelector('section')
    const [card] = screen.getAllByRole('article')

    expect([...(section?.classList ?? [])]).not.toContain('bordered')
    expect([...(card?.classList ?? [])]).toContain('wide')
  })
})
