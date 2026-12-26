import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { RUNNER, RUNNER_PRODUCT } from '@/tests/constants'
import {
  createSessionWrapper,
  mockNextImage,
  stubResizeObserver,
} from '@/tests/utils'

const getProduct = jest.fn<(slug: string) => Promise<unknown>>()
const getProducts = jest.fn<(input: unknown) => Promise<unknown>>()

jest.unstable_mockModule('../../api', () => ({ getProduct }))

jest.unstable_mockModule('@/features/catalog', () => ({ getProducts }))

await mockNextImage()

const { SimilarProducts } = await import('./similar-products')

const wrapper = createSessionWrapper()

function makeProducts(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    ...RUNNER,
    id: `${index}`,
    slug: `pair-${index}`,
    name: `Pair ${index}`,
  }))
}

async function renderSimilar() {
  const params = Promise.resolve({ slug: 'runner' })

  return render(await SimilarProducts({ params }), { wrapper })
}

function giveProducts(items: unknown[]) {
  getProducts.mockResolvedValue({ total: items.length, items })
}

function getCardNames() {
  return screen
    .getAllByRole('article')
    .map((card) => card.querySelector('a')?.textContent)
}

beforeEach(() => {
  stubResizeObserver()
  getProduct.mockResolvedValue(RUNNER_PRODUCT)
  giveProducts([RUNNER, ...makeProducts(2)])
})

describe('SimilarProducts', () => {
  test('shows the other products of the category', async () => {
    await renderSimilar()

    const heading = screen.getByRole('heading', { level: 2 })
    const link = screen.getByRole('link', { name: 'View all' })

    expect(getProducts).toHaveBeenLastCalledWith({
      categoryIds: [RUNNER_PRODUCT.category.id],
      page: 1,
      pageSize: 13,
    })
    expect(heading.textContent).toBe('Similar sneakers')
    expect(link.getAttribute('href')).toBe('/catalog?category=sneakers')
    expect(getCardNames()).toEqual(['Pair 0', 'Pair 1'])
  })

  test('shows twelve at most, also without the current one among them', async () => {
    giveProducts(makeProducts(13))

    await renderSimilar()

    expect(screen.getAllByRole('article')).toHaveLength(12)
  })

  test.each([
    ['the category has no other product', { total: 1, items: [RUNNER] }],
    ['the list could not be read', undefined],
  ])('shows nothing when %s', async (_, products) => {
    getProducts.mockResolvedValue(products)

    const { container } = await renderSimilar()

    expect(container.innerHTML).toBe('')
  })

  test('shows nothing when the product could not be read', async () => {
    getProducts.mockClear()
    getProduct.mockResolvedValue(undefined)

    const { container } = await renderSimilar()

    expect(container.innerHTML).toBe('')
    expect(getProducts).not.toHaveBeenCalled()
  })
})
