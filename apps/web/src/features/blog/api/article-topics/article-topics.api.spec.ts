import { describe, expect, test } from '@jest/globals'
import { ArticleTopicsDocument } from '@/shared/graphql/generated'
import { ARTICLE_TOPIC_COUNTS } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()

mockConnection()

const { getArticleTopics } = await import('./article-topics.api')

describe('getArticleTopics', () => {
  test('gives the counts of the API and keeps them for minutes', async () => {
    query.mockResolvedValue({
      data: { articleTopics: ARTICLE_TOPIC_COUNTS },
    })

    const read = await getArticleTopics()

    expect(read).toEqual(ARTICLE_TOPIC_COUNTS)
    expect(query).toHaveBeenCalledWith({ query: ArticleTopicsDocument })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const read = await getArticleTopics()

    expect(read).toBeUndefined()
  })
})
