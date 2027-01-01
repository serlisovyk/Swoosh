import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockNextImage, stubResizeObserver } from '@/tests/utils'

jest.unstable_mockModule('@/features/blog', () => ({
  ArticleCard: () => null,
  getArticles: jest.fn(),
}))

jest.unstable_mockModule('@/features/catalog', () => ({
  getProducts: jest.fn(),
}))

jest.unstable_mockModule('@/features/contacts', () => ({
  WriteToUs: ({ hasPhone }: { hasPhone?: boolean }) =>
    hasPhone ? 'write to us or call' : 'write to us',
}))

await mockNextImage()

const { AboutScreen } = await import('./about-screen')

describe('AboutScreen', () => {
  beforeEach(stubResizeObserver)

  test('is headed by the name of the shop', () => {
    render(<AboutScreen />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Online store Swoosh Store')
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy()
  })

  test('shows the pictures and the advantages', () => {
    render(<AboutScreen />)

    const pictures = screen.getAllByRole('img')

    expect(pictures).toHaveLength(2)
    expect(screen.getByText('Original pairs only')).toBeTruthy()
  })

  test('says how to write to the shop and to call it', () => {
    render(<AboutScreen />)

    const sentence = screen.getByText(/question about a pair or an order/)

    expect(sentence.textContent).toBe(
      'If you have a question about a pair or an order, write to us or call.',
    )
  })

  test('leads to the custom order form', () => {
    render(<AboutScreen />)

    const link = screen.getByRole('link', { name: 'custom order form' })

    expect(link.getAttribute('href')).toBe('/custom-order')
  })
})
