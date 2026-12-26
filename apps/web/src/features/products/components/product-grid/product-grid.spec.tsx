import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import { createSessionWrapper, mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ProductGrid } = await import('./product-grid')

const wrapper = createSessionWrapper()

describe('ProductGrid', () => {
  test('shows a card for each product', () => {
    render(
      <ProductGrid
        products={[RUNNER, { ...RUNNER, id: '2', name: 'Walker' }]}
      />,
      { wrapper },
    )

    const links = screen.getAllByRole('link')

    expect(links.map((link) => link.textContent)).toEqual(['Runner', 'Walker'])
  })

  test.each([
    [true, ['eager', 'eager', 'eager', 'lazy']],
    [false, ['lazy', 'lazy', 'lazy', 'lazy']],
  ])('loads the photos by the eager first row %s', (isEager, expected) => {
    const products = ['1', '2', '3', '4'].map((id) => ({ ...RUNNER, id }))

    render(<ProductGrid products={products} isFirstRowEager={isEager} />, {
      wrapper,
    })

    const images = screen.getAllByRole('img')

    expect(images.map((image) => image.getAttribute('loading'))).toEqual(
      expected,
    )
  })
})
