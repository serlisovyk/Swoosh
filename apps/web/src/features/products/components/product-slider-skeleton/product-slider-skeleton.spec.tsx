import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { ProductSliderSkeleton } from './product-slider-skeleton'

describe('ProductSliderSkeleton', () => {
  test('says that the products are loading', () => {
    render(<ProductSliderSkeleton />)

    const list = screen.getByRole('list', { name: 'Loading products' })

    expect(list.getAttribute('aria-busy')).toBe('true')
    expect(list.children).toHaveLength(3)
    expect([...list.classList]).not.toContain('wide')
  })

  test('keeps the place of wide cards', () => {
    render(<ProductSliderSkeleton isWide />)

    const list = screen.getByRole('list', { name: 'Loading products' })

    expect([...list.classList]).toContain('wide')
  })
})
