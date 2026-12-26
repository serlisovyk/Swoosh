import { describe, expect, test } from '@jest/globals'
import { ArticlesDocument } from '@/shared/graphql/generated'
import { TIPS_PREVIEW } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getArticles } = await import('./articles.api')

const INPUT = { page: 2, pageSize: 10 }

describe('getArticles', () => {
  test('gives the page of the API and keeps it for minutes', async () => {
    const articles = { total: 11, items: [TIPS_PREVIEW] }
    query.mockResolvedValue({ data: { articles } })

    const read = await getArticles(INPUT)

    expect(read).toEqual(articles)
    expect(query).toHaveBeenCalledWith({
      query: ArticlesDocument,
      variables: { input: INPUT },
    })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const read = await getArticles(INPUT)

    expect(read).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
