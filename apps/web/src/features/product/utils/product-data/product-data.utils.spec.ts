import { describe, expect, test } from '@jest/globals'
import { RUNNER_PRODUCT } from '@/tests/constants'
import { toProductData } from './product-data.utils'

describe('toProductData', () => {
  test('describes a product with its price in dollars and its rating', () => {
    const data = toProductData(RUNNER_PRODUCT, 'runner')

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Runner',
      description: 'A light pair for long runs.',
      image: RUNNER_PRODUCT.photos.map(({ sizes }) => sizes.at(-1)?.url),
      offers: {
        '@type': 'Offer',
        url: 'http://localhost:3100/products/runner',
        price: '79.00',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: RUNNER_PRODUCT.rating.average,
        reviewCount: RUNNER_PRODUCT.rating.count,
      },
    })
  })

  test('says that a product without pairs is out of stock', () => {
    const data = toProductData({ ...RUNNER_PRODUCT, colors: [] }, 'runner')

    expect(data.offers.availability).toBe('https://schema.org/OutOfStock')
  })

  test('names no rating without reviews', () => {
    const rating = { ...RUNNER_PRODUCT.rating, average: null, count: 0 }

    const data = toProductData({ ...RUNNER_PRODUCT, rating }, 'runner')

    expect(data.aggregateRating).toBeUndefined()
  })
})
