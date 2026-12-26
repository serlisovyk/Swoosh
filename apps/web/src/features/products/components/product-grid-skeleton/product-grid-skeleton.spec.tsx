import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { ProductGridSkeleton } from './product-grid-skeleton'

describe('ProductGridSkeleton', () => {
  test('says that the products are loading', () => {
    render(<ProductGridSkeleton />)

    const list = screen.getByRole('list', { name: 'Loading products' })

    expect(list.getAttribute('aria-busy')).toBe('true')
    expect(list.children).toHaveLength(6)
    expect(screen.queryByRole('link')).toBeNull()
  })
})
