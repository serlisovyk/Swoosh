import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ProductGrid } = await import('./product-grid')

describe('ProductGrid', () => {
  test('shows a card for each product', () => {
    render(
      <ProductGrid
        products={[RUNNER, { ...RUNNER, id: '2', name: 'Walker' }]}
      />,
    )

    const links = screen.getAllByRole('link')

    expect(links.map((link) => link.textContent)).toEqual(['Runner', 'Walker'])
  })
})
