import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import { createSessionWrapper, mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ProductCard } = await import('./product-card')

const { WIDE_CARD_PHOTO_SIZES } = await import('../../constants')

const wrapper = createSessionWrapper()

describe('ProductCard', () => {
  test('has one link, named by the product, to its page', () => {
    render(<ProductCard product={RUNNER} />, { wrapper })

    const link = screen.getByRole('link')

    expect(link.textContent).toBe('Runner')
    expect(link.getAttribute('href')).toBe('/products/runner')
  })

  test('has a heart of its own, outside the link', () => {
    render(<ProductCard product={RUNNER} />, { wrapper })

    const heart = screen.getByRole('button', {
      name: 'Add Runner to favorites',
    })

    expect(screen.getByRole('link').contains(heart)).toBe(false)
  })

  test('shows whom the pair is for, its price and its colors', () => {
    render(<ProductCard product={RUNNER} />, { wrapper })

    const colors = within(screen.getByRole('list', { name: 'Colors' }))

    expect(screen.getByText('Women')).toBeTruthy()
    expect(screen.getByText('$79')).toBeTruthy()
    expect(
      colors.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(['Black', 'White'])
  })

  test('has no badge and no old price on a usual product', () => {
    render(<ProductCard product={RUNNER} />, { wrapper })

    expect(screen.queryByText(/New|Hit|Out of stock|%|Was/)).toBeNull()
  })

  test('shows the badges and the old price', () => {
    const product = {
      ...RUNNER,
      isNew: true,
      isHit: true,
      oldPrice: 9900,
      discountPercent: 20,
    }

    render(<ProductCard product={product} />, { wrapper })

    expect(screen.getByText('New')).toBeTruthy()
    expect(screen.getByText('Hit')).toBeTruthy()
    expect(screen.getByText('-20%')).toBeTruthy()
    expect(screen.getByText('$99').textContent).toBe('$99')
    expect(screen.getByText('Was')).toBeTruthy()
  })

  test('can be wide, with a wider photo', () => {
    render(<ProductCard product={RUNNER} isWide />, { wrapper })

    expect([...screen.getByRole('article').classList]).toContain('wide')
    expect(screen.getByRole('img').getAttribute('sizes')).toBe(
      WIDE_CARD_PHOTO_SIZES,
    )
  })

  test('marks a sold out product', () => {
    render(<ProductCard product={{ ...RUNNER, isInStock: false }} />, {
      wrapper,
    })

    expect(screen.getByText('Out of stock')).toBeTruthy()
    expect([...screen.getByRole('article').classList]).toContain('soldOut')
  })
})
