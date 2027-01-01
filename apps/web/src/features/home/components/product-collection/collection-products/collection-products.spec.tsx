import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import {
  createSessionWrapper,
  mockNextImage,
  stubResizeObserver,
} from '@/tests/utils'

const getProducts = jest.fn<(input: unknown) => Promise<unknown>>()

jest.unstable_mockModule('@/features/catalog', () => ({ getProducts }))

await mockNextImage()

const { CollectionProducts } = await import('./collection-products')

const { BEST_SELLERS, ON_SALE } = await import('../../../constants')

const wrapper = createSessionWrapper()

function makeProducts(count: number, isInStock = true) {
  return Array.from({ length: count }, (_, index) => ({
    ...RUNNER,
    id: `${isInStock}-${index}`,
    slug: `pair-${isInStock}-${index}`,
    name: `${isInStock ? 'Pair' : 'Gone'} ${index}`,
    isInStock,
  }))
}

function giveProducts(items: unknown[]) {
  getProducts.mockResolvedValue({ total: items.length, items })
}

beforeEach(stubResizeObserver)

describe('CollectionProducts', () => {
  test('reads the products of its condition and leads to all of them', async () => {
    giveProducts(makeProducts(2))

    render(await CollectionProducts({ collection: BEST_SELLERS }), { wrapper })

    const heading = screen.getByRole('heading', { level: 2 })
    const link = screen.getByRole('link', { name: 'View all' })

    expect(getProducts).toHaveBeenLastCalledWith({
      isHit: true,
      page: 1,
      pageSize: 24,
    })
    expect(heading.textContent).toBe('Best sellers')
    expect(link.getAttribute('href')).toBe('/catalog/hits')
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  test('shows twelve pairs at most and no sold out one', async () => {
    giveProducts([...makeProducts(3, false), ...makeProducts(13)])

    render(await CollectionProducts({ collection: BEST_SELLERS }), { wrapper })

    expect(screen.getAllByRole('article')).toHaveLength(12)
    expect(screen.queryByText(/Gone/)).toBeNull()
  })

  test('shows the sale with wide cards', async () => {
    giveProducts(makeProducts(1))

    render(await CollectionProducts({ collection: ON_SALE }), { wrapper })

    expect([...screen.getByRole('article').classList]).toContain('wide')
  })

  test.each([
    ['there is no product', { total: 0, items: [] }],
    ['every product is sold out', { total: 2, items: makeProducts(2, false) }],
    ['the list could not be read', undefined],
  ])('shows nothing when %s', async (_, products) => {
    getProducts.mockResolvedValue(products)

    const { container } = render(
      await CollectionProducts({ collection: BEST_SELLERS }),
      { wrapper },
    )

    expect(container.innerHTML).toBe('')
  })
})
