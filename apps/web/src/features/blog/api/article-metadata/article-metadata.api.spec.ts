import { describe, expect, test } from '@jest/globals'
import { TIPS_ARTICLE } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const { getArticleMetadata } = await import('./article-metadata.api')

const PARAMS = Promise.resolve({ slug: 'white-soles' })

describe('getArticleMetadata', () => {
  test('gives the title, the summary, the address and the cover', async () => {
    query.mockResolvedValue({ data: { article: TIPS_ARTICLE } })

    const metadata = await getArticleMetadata(PARAMS)

    expect(metadata).toMatchObject({
      title: 'Keeping white soles white',
      description: 'How to clean the soles and keep them clean.',
      alternates: { canonical: '/blog/white-soles' },
      openGraph: {
        images: [{ url: TIPS_ARTICLE.cover?.sizes.at(-1)?.url }],
      },
    })
  })

  test('shows the picture of the shop for an article without a cover', async () => {
    const article = { ...TIPS_ARTICLE, cover: null }

    query.mockResolvedValue({ data: { article } })

    const metadata = await getArticleMetadata(PARAMS)

    expect(metadata.openGraph).toMatchObject({
      images: [{ url: '/about/sneakers-in-the-city.webp' }],
    })
  })

  test('keeps the name of the shop when the article is not read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const metadata = await getArticleMetadata(PARAMS)

    expect(metadata).toEqual({})
  })
})
