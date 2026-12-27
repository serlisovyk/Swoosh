import { describe, expect, test } from '@jest/globals'
import { RUNNER_PRODUCT } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const { getProductMetadata } = await import('./product-metadata.api')

const PARAMS = Promise.resolve({ slug: 'runner' })

describe('getProductMetadata', () => {
  test('gives the name, the text, the address and the photo of a product', async () => {
    query.mockResolvedValue({ data: { product: RUNNER_PRODUCT } })

    const metadata = await getProductMetadata(PARAMS)

    expect(metadata).toMatchObject({
      title: 'Runner',
      description: 'A light pair for long runs.',
      alternates: { canonical: '/products/runner' },
      openGraph: {
        description: '$79. A light pair for long runs.',
        images: [
          {
            url: RUNNER_PRODUCT.photos[0]?.sizes.at(-1)?.url,
            alt: 'A black runner from the side',
          },
        ],
      },
    })
  })

  test('shows the picture of the shop for a product without a photo', async () => {
    const product = { ...RUNNER_PRODUCT, photos: [] }

    query.mockResolvedValue({ data: { product } })

    const metadata = await getProductMetadata(PARAMS)

    expect(metadata.openGraph).toMatchObject({
      images: [{ url: '/about/sneakers-in-the-city.webp' }],
    })
  })

  test('keeps a withdrawn product out of search engines', async () => {
    const product = { ...RUNNER_PRODUCT, isWithdrawn: true }

    query.mockResolvedValue({ data: { product } })

    const metadata = await getProductMetadata(PARAMS)

    expect(metadata).toEqual({
      title: 'Runner',
      robots: { index: false, follow: true },
    })
  })

  test('says nothing when the product is not read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const metadata = await getProductMetadata(PARAMS)

    expect(metadata).toEqual({})
  })
})
