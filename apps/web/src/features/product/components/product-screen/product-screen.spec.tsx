import { use, type ReactNode } from 'react'
import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

const ProductContent = jest.fn<() => ReactNode>()

jest.unstable_mockModule('../product-content', () => ({ ProductContent }))

jest.unstable_mockModule('../similar-products', () => ({
  SimilarProducts: () => use(UNFINISHED),
}))

const { ProductScreen } = await import('./product-screen')

describe('ProductScreen', () => {
  beforeEach(() => {
    ProductContent.mockImplementation(() => use(UNFINISHED))
  })

  test('shows blank boxes while the product is read', () => {
    render(<ProductScreen params={Promise.resolve({ slug: 'runner' })} />)

    const skeleton = screen.getByRole('region', { name: 'Loading product' })

    expect(skeleton.getAttribute('aria-busy')).toBe('true')
  })

  test('shows the product without waiting for the similar ones', () => {
    ProductContent.mockReturnValue(<h1>Runner</h1>)

    render(<ProductScreen params={Promise.resolve({ slug: 'runner' })} />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Runner')
  })
})
