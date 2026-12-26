import { describe, expect, test } from '@jest/globals'
import { TIPS_ARTICLE } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const { getArticleMetadata } = await import('./article-metadata.api')

const PARAMS = Promise.resolve({ slug: 'white-soles' })

describe('getArticleMetadata', () => {
  test('names the tab by the title of the article', async () => {
    query.mockResolvedValue({ data: { article: TIPS_ARTICLE } })

    const metadata = await getArticleMetadata(PARAMS)

    expect(metadata).toEqual({ title: 'Keeping white soles white' })
  })

  test('keeps the name of the shop when the article is not read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const metadata = await getArticleMetadata(PARAMS)

    expect(metadata).toEqual({})
  })
})
