import { describe, expect, test } from '@jest/globals'
import {
  ArticlesDocument,
  CatalogProductsDocument,
} from '@/shared/graphql/generated'
import { RUNNER, SNEAKERS, TIPS_PREVIEW } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const { getSitemap } = await import('./sitemap.api')

function answer(total: number) {
  query.mockResolvedValue({
    data: {
      categories: [SNEAKERS],
      products: { total, items: [RUNNER] },
      articles: { total, items: [TIPS_PREVIEW] },
    },
  })
}

describe('getSitemap', () => {
  test('lists the open pages, categories, products and articles', async () => {
    answer(1)

    const sitemap = await getSitemap()

    const urls = sitemap.map(({ url }) => url)

    expect(urls).toEqual(
      expect.arrayContaining([
        'http://localhost:3100/',
        'http://localhost:3100/catalog',
        'http://localhost:3100/catalog/sale',
        'http://localhost:3100/blog?topic=tips',
        'http://localhost:3100/privacy',
        'http://localhost:3100/catalog?category=sneakers',
        `http://localhost:3100/products/${RUNNER.slug}`,
      ]),
    )
    expect(sitemap).toContainEqual({
      url: 'http://localhost:3100/blog/white-soles',
      lastModified: TIPS_PREVIEW.publishedAt,
    })
    expect(urls.filter((url) => url.includes('/cart'))).toEqual([])
  })

  test('reads every page of the catalog and of the blog', async () => {
    answer(101)

    await getSitemap()

    const input = { page: 2, pageSize: 100 }

    expect(query).toHaveBeenCalledWith({
      query: CatalogProductsDocument,
      variables: { input },
    })
    expect(query).toHaveBeenCalledWith({
      query: ArticlesDocument,
      variables: { input },
    })
  })

  test('lists what needs no API when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const sitemap = await getSitemap()

    const urls = sitemap.map(({ url }) => url)

    expect(urls).toContain('http://localhost:3100/about')
    expect(urls.filter((url) => url.includes('/products/'))).toEqual([])
  })
})
