import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('../product-content', () => ({
  ProductContent: () => use(UNFINISHED),
}))

const { ProductScreen } = await import('./product-screen')

describe('ProductScreen', () => {
  test('shows blank boxes while the product is read', () => {
    render(<ProductScreen params={Promise.resolve({ slug: 'runner' })} />)

    const skeleton = screen.getByRole('region', { name: 'Loading product' })

    expect(skeleton.getAttribute('aria-busy')).toBe('true')
  })
})
